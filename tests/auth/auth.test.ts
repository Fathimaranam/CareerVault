import assert from "node:assert/strict";
import { after, afterEach, before, beforeEach, mock, test } from "node:test";
import { createAuth } from "@/lib/create-auth";
import {
  readResetToken,
  readVerificationStatus,
} from "@/lib/auth-messages";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "@/lib/auth-validation";
import type { EmailMessage } from "@/lib/email";
import { startTestDatabase } from "../helpers/test-database";

// These tests send real HTTP requests to Better Auth, as a browser would.
// Emails are collected in a list instead of being sent.

const BASE = "http://localhost:3000";
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const EMAIL = "person@example.com";
const PASSWORD = "correct horse battery";

let database: Awaited<ReturnType<typeof startTestDatabase>>;
let auth: ReturnType<typeof createAuth>;
let emails: EmailMessage[] = [];
let emailWorks = true;
let afterResponse: (() => Promise<void>)[] = [];
let logged: string[] = [];
let nextIp = 0;

before(async () => {
  database = await startTestDatabase();
  auth = createAuth({
    prisma: database.prisma,
    secret: "test-secret-that-is-long-enough-1234",
    baseURL: BASE,
    sendEmail: async (message) => {
      if (!emailWorks) throw new Error(`could not send to ${message.to}`);
      emails.push(message);
    },
    runAfterResponse: (task) => afterResponse.push(task),
  });
});
after(() => database.stop());

beforeEach(async () => {
  await database.clear();
  emails = [];
  emailWorks = true;
  afterResponse = [];
  logged = [];
  for (const method of ["log", "warn", "error"] as const) {
    mock.method(console, method, (...parts: unknown[]) => {
      logged.push(parts.join(" "));
    });
  }
  mock.timers.enable({ apis: ["Date"], now: Date.now() });
});
afterEach(() => {
  mock.timers.reset();
  mock.restoreAll();
  // No test may write an address or a password to the log.
  assert.doesNotMatch(logged.join("\n"), /@example\.com|correct horse/i);
});

type Options = { ip?: string; cookie?: string };

// Each request uses a new IP address unless the test chooses one.
async function send(path: string, body?: object, options: Options = {}) {
  const headers = new Headers({
    origin: BASE,
    "x-forwarded-for": options.ip ?? `10.1.${nextIp >> 8}.${nextIp++ & 255}`,
  });
  if (body) headers.set("content-type", "application/json");
  if (options.cookie) headers.set("cookie", options.cookie);

  const response = await auth.handler(
    new Request(path.startsWith("http") ? path : `${BASE}/api/auth${path}`, {
      method: body ? "POST" : "GET",
      headers,
      body: body && JSON.stringify(body),
    }),
  );
  const text = await response.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {} // Redirects have no JSON.
  return {
    status: response.status,
    data,
    text,
    location: response.headers.get("location"),
    retryAfter: response.headers.get("x-retry-after"),
    cookie: response.headers
      .getSetCookie()
      .map((value) => value.split(";")[0])
      .join("; "),
  };
}

const register = (changes: object = {}, options?: Options) =>
  send(
    "/sign-up/email",
    { name: "Person", email: EMAIL, password: PASSWORD, ...changes },
    options,
  );
const login = (changes: object = {}, options?: Options) =>
  send("/sign-in/email", { email: EMAIL, password: PASSWORD, ...changes }, options);
const requestReset = (email = EMAIL, options?: Options) =>
  send("/request-password-reset", { email, redirectTo: "/reset-password" }, options);
const resendVerification = (email = EMAIL, options?: Options) =>
  send("/send-verification-email", { email, callbackURL: "/login" }, options);
const resetPassword = (token: string, newPassword: string) =>
  send("/reset-password", { token, newPassword });

function lastLink() {
  const link = emails.at(-1)?.text.match(/http\S+/)?.[0];
  assert.ok(link, "an email with a link was sent");
  return link;
}

async function finishBackgroundWork() {
  for (const task of afterResponse.splice(0)) await task();
}

async function registerVerified() {
  await register();
  await send(lastLink());
  emails = [];
}

// Requests a reset link and returns the token inside it.
async function getResetToken() {
  await requestReset();
  await finishBackgroundWork();
  return new URL(lastLink()).pathname.split("/").at(-1)!;
}

async function createGoogleOnlyUser(email: string) {
  await database.prisma.user.create({
    data: {
      name: "Google user",
      email,
      emailVerified: true,
      accounts: { create: { providerId: "google", accountId: "google-1" } },
    },
  });
}

// --- Registration ---------------------------------------------------------

test("registration creates an unverified account, without a session", async () => {
  const result = await register({ name: "  Person  ", email: "Person@Example.com" });

  assert.equal(result.status, 200);
  assert.equal(result.data.verificationEmailSent, true);
  assert.equal(result.cookie, "");

  const user = await database.prisma.user.findUniqueOrThrow({
    where: { email: EMAIL },
    include: { accounts: true },
  });
  assert.equal(user.name, "Person");
  assert.equal(user.emailVerified, false);
  assert.notEqual(user.accounts[0].password, PASSWORD);
  assert.equal(await database.prisma.session.count(), 0);
  assert.equal(emails.length, 1);
  assert.equal(emails[0].to, EMAIL);
});

test("registration needs a name", async () => {
  for (const name of ["", "   ", undefined, 5]) {
    const result = await register({ name });
    assert.equal(result.status, 400);
    assert.equal(result.data.code, "NAME_REQUIRED");
  }
  assert.equal(await database.prisma.user.count(), 0);
});

test("passwords must have 8 to 128 characters", async () => {
  const attempt = async (length: number) =>
    (await register({ email: `p${length}@example.com`, password: "x".repeat(length) }))
      .status;
  assert.equal(await attempt(7), 400);
  assert.equal(await attempt(8), 200);
  assert.equal(await attempt(128), 200);
  assert.equal(await attempt(129), 400);
});

test("a registered email gets a clear message, whatever its capital letters", async () => {
  await register();
  const result = await register({ email: "PERSON@example.com" });
  assert.equal(result.status, 422);
  assert.equal(result.data.code, "USER_ALREADY_EXISTS");
  assert.equal(await database.prisma.user.count(), 1);
  assert.equal(emails.length, 1);
});

test("registering twice at the same moment creates one account", async () => {
  const results = await Promise.all([register(), register()]);
  assert.deepEqual(results.map((result) => result.status).sort(), [200, 422]);
  const refused = results.find((result) => result.status === 422);
  assert.equal(refused?.data.code, "USER_ALREADY_EXISTS");
  assert.equal(await database.prisma.user.count(), 1);
  assert.equal(await database.prisma.account.count(), 1);
});

test("if the password cannot be saved, no account is left behind", async () => {
  await database.prisma.$executeRaw`
    ALTER TABLE "account" ADD CONSTRAINT "test_block" CHECK ("providerId" <> 'credential')
  `;
  try {
    assert.ok((await register()).status >= 400);
  } finally {
    await database.prisma.$executeRaw`ALTER TABLE "account" DROP CONSTRAINT "test_block"`;
  }
  assert.equal(await database.prisma.user.count(), 0);
  assert.equal(emails.length, 0);
});

test("a failed verification email is reported and can be sent again", async () => {
  emailWorks = false;
  const result = await register();
  assert.equal(result.status, 200);
  assert.equal(result.data.verificationEmailSent, false);
  assert.equal(await database.prisma.account.count(), 1);

  const failedResend = await resendVerification();
  assert.equal(failedResend.status, 503);
  assert.equal(failedResend.data.code, "VERIFICATION_EMAIL_FAILED");

  emailWorks = true;
  assert.equal((await resendVerification()).status, 200);
  await send(lastLink());
  assert.equal((await login()).status, 200);
});

// --- Verification and login -----------------------------------------------

test("login works only after verification, which does not log in", async () => {
  await register();
  const refused = await login();
  assert.equal(refused.status, 403);
  assert.equal(refused.data.code, "EMAIL_NOT_VERIFIED");
  assert.equal(refused.cookie, "");

  const verified = await send(lastLink());
  assert.equal(verified.status, 302);
  assert.equal(verified.cookie, "");
  assert.equal(await database.prisma.session.count(), 0);

  const loggedIn = await login();
  assert.equal(loggedIn.status, 200);
  const session = await send("/get-session", undefined, { cookie: loggedIn.cookie });
  assert.equal(session.data.user.email, EMAIL);
});

test("a verification link works until 24 hours have passed", async () => {
  await register();
  const link = lastLink();

  mock.timers.tick(DAY + 1000);
  const expired = await send(link);
  assert.match(expired.location ?? "", /error=TOKEN_EXPIRED/);
  assert.equal((await login()).status, 403);

  await resendVerification();
  mock.timers.tick(DAY - 1000);
  assert.doesNotMatch((await send(lastLink())).location ?? "", /error/);
  assert.equal((await login()).status, 200);
});

test("the pages understand where an opened link leads", async () => {
  const open = async (link: string) => {
    const { location } = await send(link);
    return Object.fromEntries(new URL(location ?? "", BASE).searchParams);
  };
  const callbackURL = "/verify-email?status=verified"; // As in auth-client.ts.

  await register({ callbackURL });
  const link = lastLink();
  const broken = link.replace(/token=[^&]+/, "token=broken");
  assert.equal(readVerificationStatus(await open(broken)), "invalid");
  assert.equal(readVerificationStatus(await open(link)), "verified");

  await register({ email: "late@example.com", callbackURL });
  mock.timers.tick(DAY + MINUTE);
  assert.equal(readVerificationStatus(await open(lastLink())), "expired");

  const token = await getResetToken();
  assert.equal(readResetToken(await open(lastLink())), token);
  mock.timers.tick(HOUR + MINUTE);
  assert.equal(readResetToken(await open(lastLink())), null);
});

test("the pages show the same password limits that the server uses", () => {
  const { minPasswordLength, maxPasswordLength } =
    auth.options.emailAndPassword;
  assert.equal(PASSWORD_MIN_LENGTH, minPasswordLength);
  assert.equal(PASSWORD_MAX_LENGTH, maxPasswordLength);
});

test("resending answers the same for unknown and verified emails", async () => {
  await registerVerified();
  const known = await resendVerification();
  const unknown = await resendVerification("nobody@example.com");
  assert.deepEqual([known.status, known.text], [unknown.status, unknown.text]);
  assert.equal(emails.length, 0);
});

test("a failed login does not say what was wrong", async () => {
  await registerVerified();
  await createGoogleOnlyUser("google@example.com");
  const results = [
    await login({ password: "wrong password" }),
    await login({ email: "nobody@example.com" }),
    await login({ email: "google@example.com" }),
  ];
  for (const result of results) {
    assert.equal(result.status, 401);
    assert.equal(result.text, results[0].text);
  }
});

test("a session lasts 7 days and is extended while it is used", async () => {
  await registerVerified();
  const { cookie } = await login();
  const isActive = async () =>
    Boolean((await send("/get-session", undefined, { cookie })).data);

  mock.timers.tick(6 * DAY);
  assert.equal(await isActive(), true); // Extended to day 13.
  mock.timers.tick(6 * DAY);
  assert.equal(await isActive(), true); // Extended to day 19.
  mock.timers.tick(7 * DAY + 1000);
  assert.equal(await isActive(), false);
});

test("the session token is only in the cookie, never in an answer", async () => {
  await registerVerified();
  const loggedIn = await login();
  const { token } = await database.prisma.session.findFirstOrThrow();
  assert.ok(decodeURIComponent(loggedIn.cookie).includes(token));
  assert.equal(loggedIn.data.user.email, EMAIL);
  assert.ok(!loggedIn.text.includes(token));

  // Also when the session is extended, which must still renew the cookie.
  mock.timers.tick(2 * DAY);
  const { cookie } = loggedIn;
  const session = await send("/get-session", undefined, { cookie });
  assert.equal(session.data.user.email, EMAIL);
  assert.ok(!session.text.includes(token));
  assert.ok(decodeURIComponent(session.cookie).includes(token));
});

test("logout ends the session on the server", async () => {
  await registerVerified();
  const { cookie } = await login();
  assert.equal((await send("/sign-out", {}, { cookie })).status, 200);
  assert.equal(await database.prisma.session.count(), 0);
});

// --- Password reset -------------------------------------------------------

test("forgot password answers the same for every kind of account", async () => {
  await registerVerified();
  await createGoogleOnlyUser("google@example.com");

  const known = await requestReset();
  const unknown = await requestReset("nobody@example.com");
  const google = await requestReset("google@example.com");
  emailWorks = false;
  const failing = await requestReset();

  assert.equal(known.status, 200);
  for (const other of [unknown, google, failing]) {
    assert.deepEqual([other.status, other.text], [known.status, known.text]);
  }
  // Nothing was sent while the user waited.
  assert.equal(emails.length, 0);
});

test("only an account with a password receives a reset email", async () => {
  await registerVerified();
  await createGoogleOnlyUser("google@example.com");
  await requestReset("google@example.com");
  await requestReset("nobody@example.com");
  await requestReset();
  await finishBackgroundWork();
  assert.deepEqual(emails.map((email) => email.to), [EMAIL]);
});

test("a failed reset email is logged", async () => {
  await registerVerified();
  emailWorks = false;
  await requestReset();
  await finishBackgroundWork();
  assert.match(logged.join("\n"), /Password reset email was not sent/);
});

test("a reset changes the password once and ends all sessions", async () => {
  await registerVerified();
  await login();
  const token = await getResetToken();

  const result = await resetPassword(token, "a new password");
  assert.equal(result.status, 200);
  assert.equal(result.cookie, "");
  assert.equal(await database.prisma.session.count(), 0);
  assert.equal((await login()).status, 401);
  assert.equal((await login({ password: "a new password" })).status, 200);

  const again = await resetPassword(token, "another password");
  assert.equal(again.status, 400);
  assert.equal(again.data.code, "INVALID_TOKEN");
});

test("one reset link used twice at the same moment works once", async () => {
  await registerVerified();
  const token = await getResetToken();
  const results = await Promise.all([
    resetPassword(token, "first password"),
    resetPassword(token, "second password"),
  ]);
  assert.deepEqual(results.map((result) => result.status).sort(), [200, 400]);
});

test("a reset link stops working after 1 hour", async () => {
  await registerVerified();
  const token = await getResetToken();
  mock.timers.tick(HOUR + 1000);
  const result = await resetPassword(token, "a new password");
  assert.equal(result.data.code, "INVALID_TOKEN");
  assert.equal((await login()).status, 200);
});

test("the database never holds a usable reset token", async () => {
  await registerVerified();
  const token = await getResetToken();
  const opened = await send(lastLink());
  assert.ok(opened.location?.endsWith(`/reset-password?token=${token}`));

  const limits = await database.prisma.rateLimit.findMany();
  assert.ok(limits.every((row) => !row.key.includes(token)));
  const rows = await database.prisma.verification.findMany();
  assert.equal(rows.length, 1);
  assert.ok(!JSON.stringify(rows).includes(token));
});

test("resetting a password does not verify the email", async () => {
  await register();
  const token = await getResetToken();
  assert.equal((await resetPassword(token, "a new password")).status, 200);
  assert.equal((await login({ password: "a new password" })).status, 403);
});

// --- Limits ---------------------------------------------------------------

test("each email is limited, whichever IP address is used", async () => {
  await registerVerified(); // Uses one registration attempt.
  const actions = [
    { run: () => register(), allowed: 2 },
    { run: () => requestReset(), allowed: 3 },
    { run: () => resendVerification(), allowed: 3 },
  ];
  for (const { run, allowed } of actions) {
    for (let i = 0; i < allowed; i++) assert.notEqual((await run()).status, 429);
    const refused = await run();
    assert.equal(refused.status, 429);
    assert.ok(Number(refused.retryAfter) > 0);
  }
  mock.timers.tick(10 * MINUTE);
  for (const { run } of actions) assert.notEqual((await run()).status, 429);
});

test("each IP address is limited, whichever email is used", async () => {
  const actions = [
    // Too short a password, so that no accounts need to be created.
    { max: 20, run: (email: string, ip: string) => register({ email, password: "x" }, { ip }) },
    { max: 20, run: (email: string, ip: string) => requestReset(email, { ip }) },
    { max: 30, run: (email: string, ip: string) => login({ email }, { ip }) },
  ];
  for (const { run, max } of actions) {
    for (let i = 0; i < max; i++) {
      assert.notEqual((await run(`u${i}@example.com`, "10.9.9.9")).status, 429);
    }
    assert.equal((await run("new@example.com", "10.9.9.9")).status, 429);
    // Neither the email nor any other IP address was affected.
    assert.notEqual((await run("new@example.com", "10.9.9.8")).status, 429);
  }
});

test("resending is limited per IP address", async () => {
  // Together, because Better Auth makes each answer take at least 500 ms.
  const results = await Promise.all(
    Array.from({ length: 21 }, (_, i) =>
      resendVerification(`u${i}@example.com`, { ip: "10.9.9.9" }),
    ),
  );
  assert.equal(results.filter((result) => result.status === 429).length, 1);
});

test("login is limited to 5 a minute per email and IP address", async () => {
  await registerVerified();
  const ip = "10.9.9.9";
  for (let i = 0; i < 5; i++) {
    assert.equal((await login({ password: "wrong password" }, { ip })).status, 401);
  }
  // Even the correct password has to wait, but only from this IP address.
  assert.equal((await login({}, { ip })).status, 429);
  assert.equal((await login()).status, 200);
  mock.timers.tick(MINUTE);
  assert.equal((await login({}, { ip })).status, 200);
});

test("limits treat unknown emails like registered ones", async () => {
  await registerVerified();
  const statuses = async (email: string) => {
    const found = [];
    for (let i = 0; i < 4; i++) found.push((await requestReset(email)).status);
    return found;
  };
  assert.deepEqual(await statuses(EMAIL), [200, 200, 200, 429]);
  assert.deepEqual(await statuses("nobody@example.com"), [200, 200, 200, 429]);
});

test("the limit table never holds a readable email", async () => {
  await register();
  await login();
  const rows = await database.prisma.rateLimit.findMany();
  assert.ok(rows.length >= 5);
  for (const row of rows) assert.doesNotMatch(row.key, /@|person/i);
});

// --- Safety ---------------------------------------------------------------

test("unusual request bodies are refused without a crash", async () => {
  for (const path of ["/sign-in/email", "/sign-up/email", "/request-password-reset"]) {
    for (const body of [{}, [], { name: "x", email: 5 }, { name: "x", email: ["a"] }]) {
      assert.equal((await send(path, body)).status, 400);
    }
  }
});

test("links cannot lead to another website", async () => {
  await registerVerified();
  const body = { email: EMAIL, redirectTo: "https://evil.example" };
  assert.equal((await send("/request-password-reset", body)).status, 403);
});

test("accounts are never linked, and unused endpoints are closed", async () => {
  assert.equal(auth.options.account.accountLinking.enabled, false);
  for (const path of ["/link-social", "/change-email", "/update-user"]) {
    assert.equal((await send(path, {})).status, 404);
  }
});

test("a short secret is refused", () => {
  assert.throws(
    () =>
      createAuth({
        prisma: database.prisma,
        secret: "short",
        baseURL: BASE,
        sendEmail: async () => {},
        runAfterResponse: () => {},
      }),
    /at least 32 characters/,
  );
});
