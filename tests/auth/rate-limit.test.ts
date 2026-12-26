import assert from "node:assert/strict";
import { after, afterEach, before, beforeEach, mock, test } from "node:test";
import {
  consumeEmailLimits,
  createRateLimiter,
  deleteExpiredRateLimits,
  type RateLimiter,
} from "@/lib/auth-rate-limit";
import { startTestDatabase } from "../helpers/test-database";

const RULE = { window: 60, max: 3 };
const SECRET = "test-secret-that-is-long-enough-1234";

let database: Awaited<ReturnType<typeof startTestDatabase>>;
let limiter: RateLimiter;

before(async () => {
  database = await startTestDatabase();
  limiter = createRateLimiter(database.prisma);
});
after(() => database.stop());

beforeEach(async () => {
  await database.clear();
  // Only the clock is replaced. Tests move it instead of waiting.
  mock.timers.enable({ apis: ["Date"], now: 1_800_000_000_000 });
});
afterEach(() => {
  mock.timers.reset();
  mock.restoreAll();
});

async function consumeTimes(times: number, key = "key") {
  const results = [];
  for (let i = 0; i < times; i++) results.push(await limiter.consume(key, RULE));
  return results;
}

test("allows exactly the maximum, then refuses", async () => {
  const results = await consumeTimes(5);
  assert.deepEqual(
    results.map((result) => result.allowed),
    [true, true, true, false, false],
  );
  assert.deepEqual(results[0], { allowed: true, retryAfter: null });
  assert.equal(results[3].retryAfter, 60);
});

test("a period ends exactly when its time is up, not 1 ms earlier", async () => {
  await consumeTimes(3);

  mock.timers.tick(59_999);
  assert.deepEqual(await limiter.consume("key", RULE), {
    allowed: false,
    retryAfter: 1,
  });

  mock.timers.tick(1);
  const results = await consumeTimes(4);
  assert.deepEqual(
    results.map((result) => result.allowed),
    [true, true, true, false],
  );
});

test("later attempts never extend a period", async () => {
  await consumeTimes(1);
  mock.timers.tick(50_000);
  await consumeTimes(5); // Two are allowed and three are refused.
  mock.timers.tick(10_000); // 60 seconds after the first attempt.
  assert.equal((await limiter.consume("key", RULE)).allowed, true);
});

test("attempts at the same moment cannot pass the limit together", async () => {
  const consumeTogether = () =>
    Promise.all(Array.from({ length: 20 }, () => limiter.consume("key", RULE)));
  const countAllowed = (results: { allowed: boolean }[]) =>
    results.filter((result) => result.allowed).length;

  assert.equal(countAllowed(await consumeTogether()), 3);
  mock.timers.tick(60_000); // Also when a new period starts.
  assert.equal(countAllowed(await consumeTogether()), 3);
});

test("different keys are counted separately", async () => {
  await consumeTimes(4, "first");
  assert.equal((await limiter.consume("second", RULE)).allowed, true);
});

test("cleanup deletes only counters that can no longer matter", async () => {
  await consumeTimes(1, "old");
  mock.timers.tick(1);
  await consumeTimes(1, "recent");
  mock.timers.tick(599_999); // "old" is 10 minutes old, "recent" 1 ms less.

  await deleteExpiredRateLimits(database.prisma);
  const rows = await database.prisma.rateLimit.findMany();
  assert.deepEqual(rows.map((row) => row.key), ["recent"]);
});

test("counting sometimes triggers the cleanup", async () => {
  await consumeTimes(1, "old");
  mock.timers.tick(600_000);

  mock.method(Math, "random", () => 0.5);
  await consumeTimes(1, "a");
  assert.equal(await database.prisma.rateLimit.count(), 2);

  mock.method(Math, "random", () => 0);
  await consumeTimes(1, "a");
  assert.equal(await database.prisma.rateLimit.count(), 1);
});

test("login: 5 per minute for one email and IP, 60 per 10 minutes for one email", async () => {
  const login = (ip: string) =>
    consumeEmailLimits(limiter, SECRET, {
      path: "/sign-in/email",
      email: "a@example.com",
      ip,
    });

  for (let i = 0; i < 5; i++) assert.equal((await login("10.0.0.1")).allowed, true);
  // Refused by the pair limit, so these do not count towards the 60.
  for (let i = 0; i < 5; i++) assert.equal((await login("10.0.0.1")).allowed, false);

  for (let i = 0; i < 55; i++) {
    const ip = `10.0.1.${Math.floor(i / 5)}`;
    assert.equal((await login(ip)).allowed, true, `attempt ${i + 6}`);
  }
  assert.deepEqual(await login("10.0.2.1"), { allowed: false, retryAfter: 600 });
});

test("the email is ignored for capital letters and never stored readably", async () => {
  const attempt = (email: string) =>
    consumeEmailLimits(limiter, SECRET, {
      path: "/sign-up/email",
      email,
      ip: null,
    });
  for (const email of ["a@example.com", "A@example.com", "a@EXAMPLE.com"]) {
    assert.equal((await attempt(email)).allowed, true);
  }
  assert.equal((await attempt("a@example.com")).allowed, false);

  const rows = await database.prisma.rateLimit.findMany();
  assert.equal(rows.length, 1);
  assert.match(rows[0].key, /^email\|\/sign-up\/email\|[0-9a-f]{64}$/);
});
