import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { describeFailure } from "@/lib/auth-messages";
import {
  checkEmail,
  checkName,
  checkNewPassword,
  readPassword,
  readText,
} from "@/lib/auth-validation";

const failure = { code: null, status: 400, retryAfter: null };

test("form values: text is trimmed, a password is not", () => {
  const form = new FormData();
  form.set("email", "  a@example.com ");
  form.set("password", "  spaces count  ");
  assert.equal(readText(form, "email"), "a@example.com");
  assert.equal(readText(form, "missing"), "");
  assert.equal(readPassword(form), "  spaces count  ");
});

test("form checks name what to fix", () => {
  assert.match(checkName("") ?? "", /Enter your name/);
  assert.equal(checkName("Person"), undefined);

  assert.match(checkEmail("") ?? "", /Enter your email/);
  for (const email of ["person", "person@", "person@home", "a b@example.com"]) {
    assert.match(checkEmail(email) ?? "", /full email address/, email);
  }
  assert.equal(checkEmail("first.last+tag@mail.example.com"), undefined);

  assert.match(checkNewPassword("") ?? "", /Enter a password/);
  assert.match(checkNewPassword("x".repeat(7)) ?? "", /too short/);
  assert.equal(checkNewPassword("x".repeat(8)), undefined);
  assert.equal(checkNewPassword("x".repeat(128)), undefined);
  assert.match(checkNewPassword("x".repeat(129)) ?? "", /too long/);
});

test("failures become clear messages", () => {
  const formMessage = (changes: object) =>
    describeFailure({ ...failure, ...changes }).form ?? "";

  assert.match(formMessage({ status: 0 }), /could not reach/);
  assert.match(formMessage({ status: 429, retryAfter: 40 }), /in a minute/);
  assert.match(formMessage({ status: 429, retryAfter: 301 }), /in 6 minutes/);
  assert.match(formMessage({ status: 429 }), /try again later/);
  assert.match(formMessage({ status: 500 }), /went wrong/);
  assert.match(formMessage({ code: "SOMETHING_NEW" }), /went wrong/);

  const { fields } = describeFailure({ ...failure, code: "PASSWORD_TOO_SHORT" });
  assert.match(fields?.password ?? "", /8 to 128/);
});

test("requests report every outcome without throwing", async () => {
  // The client keeps the fetch function that exists when it is loaded, so the
  // replacement must come first. The address does not exist, so that even a
  // mistake here could never reach a running server.
  let respond = (): Response => assert.fail("no answer was prepared");
  const fetchMock = mock.method(globalThis, "fetch", async () => respond());
  process.env.BETTER_AUTH_URL = "http://careervault.invalid";
  const { isSessionEnded, logIn, register } = await import("@/lib/auth-client");
  const person = { name: "P", email: "a@example.com", password: "long enough" };

  respond = () => Response.json({ user: {}, verificationEmailSent: false });
  assert.deepEqual(await register(person), { failure: null, emailSent: false });

  respond = () => Response.json({ user: {}, verificationEmailSent: true });
  assert.deepEqual(await register(person), { failure: null, emailSent: true });

  respond = () =>
    Response.json({ code: "EMAIL_NOT_VERIFIED" }, { status: 403 });
  assert.equal((await logIn(person)).failure?.code, "EMAIL_NOT_VERIFIED");

  respond = () =>
    Response.json({}, { status: 429, headers: { "x-retry-after": "42" } });
  assert.deepEqual((await logIn(person)).failure, {
    code: null,
    status: 429,
    retryAfter: 42,
  });

  // Only a clear answer may send someone to the login page.
  respond = () => Response.json(null);
  assert.equal(await isSessionEnded(), true);
  respond = () => Response.json({ user: {}, session: {} });
  assert.equal(await isSessionEnded(), false);
  respond = () => Response.json({}, { status: 500 });
  assert.equal(await isSessionEnded(), false);

  respond = () => {
    throw new TypeError("Failed to fetch");
  };
  assert.equal((await logIn(person)).failure?.status, 0);
  assert.equal(await isSessionEnded(), false);
  assert.equal(fetchMock.mock.callCount(), 9);
});
