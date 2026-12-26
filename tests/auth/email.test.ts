import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { createSendEmail } from "@/lib/email";

const MESSAGE = {
  to: "person@example.com",
  subject: "Subject",
  text: "https://example.com/secret-link",
};
const RESEND = { apiKey: "test-key", from: "App <app@example.com>" };

afterEach(() => mock.restoreAll());

// Replaces the network. Each call takes the next answer from the list.
function fakeFetch(...answers: (number | Error)[]) {
  return mock.method(globalThis, "fetch", async () => {
    const answer = answers.shift();
    if (typeof answer !== "number") throw answer;
    return new Response("{}", { status: answer });
  });
}

const send = createSendEmail({ ...RESEND, isDevelopment: false });

test("sends one request to Resend", async () => {
  const request = fakeFetch(200);
  await send(MESSAGE);

  assert.equal(request.mock.callCount(), 1);
  const [url, options] = request.mock.calls[0].arguments;
  assert.equal(url, "https://api.resend.com/emails");
  assert.deepEqual(JSON.parse(String(options?.body)), {
    from: RESEND.from,
    ...MESSAGE,
  });
});

test("tries again after a temporary problem, with the same idempotency key", async () => {
  const request = fakeFetch(new Error("network"), 503, 200);
  await send(MESSAGE);

  const keys = request.mock.calls.map((call) =>
    new Headers(call.arguments[1]?.headers).get("Idempotency-Key"),
  );
  assert.equal(keys.length, 3);
  assert.ok(keys[0]);
  assert.equal(new Set(keys).size, 1);
});

test("gives up after three attempts with an error that reveals nothing", async () => {
  const request = fakeFetch(500, 429, 500);
  await assert.rejects(send(MESSAGE), {
    name: "EmailDeliveryError",
    message: "Resend answered with status 500.",
  });
  assert.equal(request.mock.callCount(), 3);
});

test("does not repeat a request that can never work", async () => {
  const request = fakeFetch(401);
  await assert.rejects(send(MESSAGE), { name: "EmailDeliveryError" });
  assert.equal(request.mock.callCount(), 1);
});

test("without a key, prints the link in development only", async () => {
  const request = fakeFetch();
  const log = mock.method(console, "log", () => {});
  const settings = { apiKey: undefined, from: undefined };

  await createSendEmail({ ...settings, isDevelopment: true })(MESSAGE);
  assert.match(String(log.mock.calls[0].arguments[0]), /secret-link/);

  await assert.rejects(
    createSendEmail({ ...settings, isDevelopment: false })(MESSAGE),
    { name: "EmailDeliveryError" },
  );
  assert.equal(log.mock.callCount(), 1);
  assert.equal(request.mock.callCount(), 0);
});
