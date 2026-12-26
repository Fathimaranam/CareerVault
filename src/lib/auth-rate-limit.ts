import { createHmac } from "node:crypto";
import type { PrismaClient } from "@/generated/prisma/client";

// Counts attempts in fixed periods. A period starts with the first attempt and
// ends after `window` seconds, even if more attempts arrive meanwhile. The next
// attempt then starts a new period.

export type RateLimitRule = {
  /** Length of the period in seconds. */
  window: number;
  /** Attempts allowed in one period. */
  max: number;
};

export type RateLimitResult = { allowed: boolean; retryAfter: number | null };

export type RateLimiter = {
  consume: (key: string, rule: RateLimitRule) => Promise<RateLimitResult>;
};

const MINUTE = 60;

/** Limits per IP address. Better Auth applies these before anything else. */
export const IP_LIMITS = {
  "/sign-in/email": { window: MINUTE, max: 30 },
  "/sign-up/email": { window: 10 * MINUTE, max: 20 },
  "/request-password-reset": { window: 10 * MINUTE, max: 20 },
  "/send-verification-email": { window: 10 * MINUTE, max: 20 },
} satisfies Record<string, RateLimitRule>;

/** Limits per email address, whichever IP address the attempts come from. */
const EMAIL_LIMITS: Record<string, RateLimitRule> = {
  "/sign-in/email": { window: 10 * MINUTE, max: 60 },
  "/sign-up/email": { window: 10 * MINUTE, max: 3 },
  "/request-password-reset": { window: 10 * MINUTE, max: 3 },
  "/send-verification-email": { window: 10 * MINUTE, max: 3 },
};

/** Login only: one email address tried from one IP address. */
const LOGIN_PAIR_LIMIT: RateLimitRule = { window: MINUTE, max: 5 };

// No period is longer than this, so older rows are never needed again.
const LONGEST_WINDOW_SECONDS = 10 * MINUTE;

const CLEANUP_PROBABILITY = 0.01;

/** Deletes counters whose period has certainly ended. */
export async function deleteExpiredRateLimits(prisma: PrismaClient) {
  const cutoff = BigInt(Date.now() - LONGEST_WINDOW_SECONDS * 1000);
  await prisma.rateLimit.deleteMany({
    where: { lastRequest: { lte: cutoff } },
  });
}

export function createRateLimiter(prisma: PrismaClient): RateLimiter {
  return {
    async consume(key, { window, max }) {
      const now = Date.now();
      const windowMs = window * 1000;
      const expiredAt = BigInt(now - windowMs);

      // Checking and counting happen in one SQL statement. PostgreSQL locks the
      // row while it runs, so requests arriving together are counted one after
      // another and cannot all read the same old number. The count stops at
      // max + 1, which is enough to know that the limit was passed.
      const [row] = await prisma.$queryRaw<
        { count: number; lastRequest: bigint }[]
      >`
        INSERT INTO "rateLimit" AS r ("id", "key", "count", "lastRequest")
        VALUES (gen_random_uuid(), ${key}, 1, ${BigInt(now)}::bigint)
        ON CONFLICT ("key") DO UPDATE SET
          "count" = CASE
            WHEN r."lastRequest" <= ${expiredAt}::bigint THEN 1
            ELSE LEAST(r."count" + 1, ${max + 1}::int)
          END,
          "lastRequest" = CASE
            WHEN r."lastRequest" <= ${expiredAt}::bigint THEN ${BigInt(now)}::bigint
            ELSE r."lastRequest"
          END
        RETURNING "count", "lastRequest"
      `;

      // About one call in a hundred also removes old rows, so the table stays
      // small. A failed cleanup must not block a login.
      if (Math.random() < CLEANUP_PROBABILITY) {
        await deleteExpiredRateLimits(prisma).catch(() =>
          console.error("[auth] Could not delete old rate limit rows."),
        );
      }

      if (row.count <= max) return { allowed: true, retryAfter: null };

      const msLeft = Number(row.lastRequest) + windowMs - now;
      return {
        allowed: false,
        retryAfter: Math.max(1, Math.ceil(msLeft / 1000)),
      };
    },
  };
}

/**
 * Applies the email limits for one request. These limits also count addresses
 * that have no account, so being limited never reveals whether one exists.
 */
export async function consumeEmailLimits(
  limiter: RateLimiter,
  secret: string,
  attempt: { path: string; email: string; ip: string | null },
): Promise<RateLimitResult> {
  const { path, ip } = attempt;
  const emailRule = EMAIL_LIMITS[path];
  if (!emailRule) return { allowed: true, retryAfter: null };

  // Better Auth ignores capital letters in emails, so the limits must too.
  const email = attempt.email.toLowerCase();

  // A plain hash of an email can be found by hashing likely addresses. Mixing in
  // the secret prevents that for anyone who sees only the database.
  const hash = (value: string) =>
    createHmac("sha256", secret).update(value).digest("hex");

  if (path === "/sign-in/email") {
    const pair = await limiter.consume(
      `email+ip|${path}|${hash(`${email}|${ip ?? "unknown"}`)}`,
      LOGIN_PAIR_LIMIT,
    );
    // Attempts refused here do not use up the wider email limit, so one IP
    // address cannot quickly lock the owner out.
    if (!pair.allowed) return pair;
  }

  return limiter.consume(`email|${path}|${hash(email)}`, emailRule);
}
