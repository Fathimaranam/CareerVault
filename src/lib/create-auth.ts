import { betterAuth, type BetterAuthOptions } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import {
  APIError,
  createAuthMiddleware,
  getIP,
  isAPIError,
} from "better-auth/api";
import type { PrismaClient } from "@/generated/prisma/client";
import {
  consumeEmailLimits,
  createRateLimiter,
  IP_LIMITS,
} from "@/lib/auth-rate-limit";
import type { SendEmail } from "@/lib/email";

// All login rules (SRS Section 3.3). The application uses the instance in
// src/lib/auth.ts. This function receives everything it needs from outside, so
// tests can pass a temporary database and a fake email sender.

const HOUR = 60 * 60;
const DAY = 24 * HOUR;

type AuthDependencies = {
  prisma: PrismaClient;
  secret: string;
  baseURL: string;
  sendEmail: SendEmail;
  /** Runs work after the response is sent, and keeps the server alive for it. */
  runAfterResponse: (task: () => Promise<void>) => void;
};

// Better Auth endpoints that CareerVault does not use. Closing them leaves less
// to protect. Remove a path from this list when a feature needs it.
const UNUSED_PATHS = [
  "/account-info",
  "/change-email",
  "/change-password",
  "/delete-user",
  "/delete-user/callback",
  "/get-access-token",
  "/link-social",
  "/list-accounts",
  "/list-sessions",
  "/refresh-token",
  "/revoke-other-sessions",
  "/revoke-session",
  "/revoke-sessions",
  "/sign-in/social", // Until Google sign-in is added.
  "/unlink-account",
  "/update-session",
  "/update-user",
  "/verify-password",
];

export function createAuth(dependencies: AuthDependencies) {
  const { prisma, secret, baseURL, sendEmail, runAfterResponse } = dependencies;

  if (secret.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must be at least 32 characters long.");
  }

  const limiter = createRateLimiter(prisma);

  // New users whose verification email failed, until the response is written.
  const failedVerificationEmails = new Set<string>();

  return betterAuth({
    appName: "CareerVault",
    secret,
    baseURL,

    // transaction: the user and their password are saved together or not at all.
    database: prismaAdapter(prisma, {
      provider: "postgresql",
      transaction: true,
    }),
    advanced: { database: { generateId: "uuid" } },
    logger: { level: "warn", log: writeSafeLog },
    disabledPaths: UNUSED_PATHS,

    // One email address has one account. Google and password accounts are never
    // joined automatically (FR-40).
    account: { accountLinking: { enabled: false } },

    session: { expiresIn: 7 * DAY, updateAge: DAY },

    // Reset tokens are stored as hashes, so a database leak reveals no links.
    verification: { storeIdentifier: "hashed" },

    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      autoSignIn: false,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      resetPasswordTokenExpiresIn: HOUR,
      revokeSessionsOnPasswordReset: true,

      // Sending takes time and can fail, and both happen only for real accounts.
      // Doing it after the response keeps the answer the same for everyone
      // (FR-46).
      sendResetPassword: async ({ user, url }) => {
        runAfterResponse(async () => {
          try {
            // An account that uses only Google has no password to reset.
            const passwordAccount = await prisma.account.findFirst({
              where: { userId: user.id, providerId: "credential" },
              select: { id: true },
            });
            if (!passwordAccount) return;

            await sendEmail(passwordResetEmail(user.email, url));
          } catch (error) {
            logFailure("Password reset email was not sent", error);
          }
        });
      },
    },

    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: false,
      autoSignInAfterVerification: false,
      expiresIn: DAY,

      // The request waits for this, so the user learns about a failure.
      sendVerificationEmail: async ({ user, url }) => {
        try {
          await sendEmail(verificationEmail(user.email, url));
        } catch (error) {
          logFailure("Verification email was not sent", error);
          failedVerificationEmails.add(user.id);
          throw new APIError("SERVICE_UNAVAILABLE", {
            code: "VERIFICATION_EMAIL_FAILED",
            message:
              "We could not send the verification email. Please try again later.",
          });
        }
      },
    },

    // Better Auth applies these limits per IP address. The limits per email
    // address are in the "before" hook below.
    rateLimit: {
      enabled: true,
      customRules: IP_LIMITS,
      customStorage: {
        // The key contains the request path, and the path of an opened reset
        // link contains its token. The token must not be stored.
        consume: (key, rule) =>
          limiter.consume(
            key.replace(/\/reset-password\/.*/, "/reset-password/:token"),
            rule,
          ),
      },
    },

    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        const body: Record<string, unknown> = ctx.body ?? {};
        const isSignUp = ctx.path === "/sign-up/email";
        const name = typeof body.name === "string" ? body.name.trim() : "";

        if (isSignUp && !name) {
          throw new APIError("BAD_REQUEST", {
            code: "NAME_REQUIRED",
            message: "Enter your name.",
          });
        }

        // Better Auth itself refuses a request with a missing email.
        if (typeof body.email !== "string") return;

        const source = ctx.request ?? ctx.headers;
        const limit = await consumeEmailLimits(limiter, secret, {
          path: ctx.path,
          email: body.email,
          ip: source ? getIP(source, ctx.context.options) : null,
        });
        if (!limit.allowed) {
          throw new APIError(
            "TOO_MANY_REQUESTS",
            {
              code: "TOO_MANY_REQUESTS",
              message: "Too many requests. Please try again later.",
            },
            { "X-Retry-After": String(limit.retryAfter) },
          );
        }

        if (!isSignUp) return;

        // Better Auth would answer "success" here to hide the account. FR-41
        // asks for a clear message instead.
        if (await ctx.context.internalAdapter.findUserByEmail(body.email)) {
          throw accountExistsError();
        }
        return { context: { body: { ...body, name } } };
      }),

      after: createAuthMiddleware(async (ctx) => {
        const result = ctx.context.returned;
        if (ctx.path === "/sign-in/email" || ctx.path === "/get-session") {
          return isAPIError(result) ? undefined : ctx.json(hideToken(result));
        }
        if (ctx.path !== "/sign-up/email") return;
        const failed = isAPIError(result);
        if (failed && result.body?.code !== "FAILED_TO_CREATE_USER") return;

        // Two registrations for one email can pass the check above together.
        // Only one is saved. For the other, Better Auth returns an error or a
        // made-up user, so compare the result with the saved account.
        const saved = await ctx.context.internalAdapter.findUserByEmail(
          ctx.body.email,
        );
        const userId = failed
          ? null
          : (result as { user: { id: string } }).user.id;
        if (saved && saved.user.id !== userId) throw accountExistsError();
        if (!userId) return;

        // The account exists even if its email failed. Saying so lets the page
        // offer "send again" instead of a registration that cannot be repeated.
        const emailFailed = failedVerificationEmails.delete(userId);
        return ctx.json({
          ...(result as object),
          verificationEmailSent: !emailFailed,
        });
      }),
    },
  } satisfies BetterAuthOptions);
}

// The session token travels only in a cookie that scripts cannot read. Better Auth
// also writes it into these answers, where a script could.
function hideToken(answer: unknown) {
  const safe = structuredClone(answer) as {
    token?: string;
    session?: { token?: string };
  } | null;
  delete safe?.token;
  delete safe?.session?.token;
  return safe;
}

function accountExistsError() {
  return new APIError("UNPROCESSABLE_ENTITY", {
    code: "USER_ALREADY_EXISTS",
    message:
      "An account with this email address already exists. Log in or reset your password.",
  });
}

// The emails leave out the user's name. Anyone can register someone else's
// address, and could otherwise put their own text into an email we send.

function verificationEmail(to: string, url: string) {
  return {
    to,
    subject: "Verify your email for CareerVault",
    text:
      `Open this link to verify your email address:\n\n${url}\n\n` +
      "The link works for 24 hours. After that, log in to CareerVault.\n\n" +
      "If you did not create an account, ignore this email.",
  };
}

function passwordResetEmail(to: string, url: string) {
  return {
    to,
    subject: "Reset your CareerVault password",
    text:
      `Open this link to choose a new password:\n\n${url}\n\n` +
      "The link works for 1 hour and only once.\n\n" +
      "If you did not ask for this, ignore this email. Your password stays the same.",
  };
}

function logFailure(message: string, error: unknown) {
  // Only our own email errors are known to have a safe message.
  const { name, message: details } = error as Error;
  console.error(
    `[auth] ${message}: ${name === "EmailDeliveryError" ? details : name}`,
  );
}

// Better Auth can pass whole error objects to the log, and those may contain an
// email address. Only the error's type and code are written.
function writeSafeLog(level: string, message: string, ...details: unknown[]) {
  const errors = details
    .filter((detail) => detail instanceof Error)
    .map((error) => [error.name, (error as { code?: string }).code].join(" "));
  const write = level === "error" ? console.error : console.warn;
  write(`[auth] ${[message, ...errors].join(" ").trim()}`);
}
