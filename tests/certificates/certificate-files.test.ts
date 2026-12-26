import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, beforeEach, test, type TestContext } from "node:test";
import { certificateFilePolicy as policy } from "@/config/certificate-files";
import {
  createCertificateFiles,
  createStorageKey,
} from "@/lib/certificates/certificate-files";
import { createCertificateHandlers } from "@/lib/certificates/request-handlers";
import { createVault } from "@/lib/certificates/vault";
import { createStorage } from "@/lib/storage";
import { startFakeStorage } from "../helpers/fake-storage";
import { startTestDatabase } from "../helpers/test-database";

// Sends real requests through the certificate code, with a temporary database
// and a storage on this computer.

const ORIGIN = "http://localhost:3000";
const PDF = "%PDF-1.7 example";

let database: Awaited<ReturnType<typeof startTestDatabase>>;
let fake: Awaited<ReturnType<typeof startFakeStorage>>;
let files: ReturnType<typeof createCertificateFiles>;
let ana: string;
let ben: string;
let currentUser: string | null;

before(async () => {
  database = await startTestDatabase({ maxConnections: 5 });
  fake = await startFakeStorage();
  files = createCertificateFiles(database.prisma, () => fake.storage);
});
after(async () => {
  await fake?.stop();
  await database?.stop();
});
beforeEach(async () => {
  await database.clear();
  fake.versions.length = 0;
  fake.requests.length = 0;
  fake.failures.PUT = fake.failures.DELETE = fake.failures.LIST = undefined;
  const add = async (email: string) =>
    (await database.prisma.user.create({ data: { name: "Person", email } })).id;
  ana = await add("ana@example.com");
  ben = await add("ben@example.com");
  currentUser = ana;
});

const handlers = (changes = {}) =>
  createCertificateHandlers({
    getUser: async () => (currentUser ? { id: currentUser } : null),
    files,
    vault: createVault(database.prisma),
    policy,
    origin: ORIGIN,
    ...changes,
  });

type Answer = {
  error?: string;
  message?: string;
  certificate?: { id: string };
  copies?: { id: string }[];
  problems?: Record<string, string>;
};

function uploadRequest(
  fields: Record<string, string> = {},
  file: File | null = new File([PDF], "scan 1.pdf", { type: "text/html" }),
) {
  const form = new FormData();
  const all = { title: "Web basics", category: "COURSE", ...fields };
  for (const [name, value] of Object.entries(all)) form.set(name, value);
  if (file) form.set("file", file);
  const request = new Request(`${ORIGIN}/api/certificates`, { method: "POST", body: form });
  request.headers.set("origin", ORIGIN);
  request.headers.set("content-length", "1000");
  return request;
}

async function upload(request = uploadRequest(), changes = {}) {
  const response = await handlers(changes).upload(request);
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);
  return { status: response.status, body: (await response.json()) as Answer };
}

async function uploadedId(fields = {}) {
  const { status, body } = await upload(uploadRequest(fields));
  assert.equal(status, 201);
  return body.certificate!.id;
}

const countCertificates = () => database.prisma.certificate.count();

/** Collects what the code logs, so that tests can look for private details. */
function captureLogs(t: TestContext) {
  const lines: string[] = [];
  t.mock.method(console, "error", (...values: unknown[]) => {
    lines.push(values.map(String).join(" "));
  });
  return lines;
}

test("storage keys are unique and say nothing about the file", () => {
  const keys = Array.from({ length: 1000 }, () => createStorageKey(ana));
  assert.equal(new Set(keys).size, 1000);
  for (const key of keys) {
    assert.match(key, new RegExp(`^users/${ana}/certificates/[0-9a-f-]{36}$`));
  }
});

test("an upload stores the original and its checked details", async () => {
  const { status, body } = await upload(
    uploadRequest({
      semester: "3",
      // Nobody can choose these values.
      userId: ben,
      storageKey: "users/other/file",
      sha256: "0".repeat(64),
    }),
  );
  assert.equal(status, 201);
  assert.deepEqual(Object.keys(body.certificate!).sort(), ["id", "title"]);

  const saved = await database.prisma.certificate.findFirstOrThrow();
  assert.equal(saved.userId, ana);
  assert.equal(saved.semester, 3);
  assert.equal(saved.originalFileName, "scan 1.pdf");
  assert.equal(saved.mimeType, "application/pdf"); // Not the claimed text/html.
  assert.equal(saved.sizeBytes, PDF.length);
  assert.match(saved.storageKey, new RegExp(`^users/${ana}/certificates/`));
  assert.equal(fake.versions[0].key, saved.storageKey);
  assert.equal(fake.versions[0].content?.toString(), PDF);
});

test("an exact copy gives a warning, and the user can keep it", async () => {
  const id = await uploadedId();
  const again = await upload(uploadRequest({}, new File([PDF], "other name.pdf")));
  assert.equal(again.status, 409);
  assert.deepEqual(again.body.copies, [{ id, title: "Web basics" }]);
  assert.equal(await countCertificates(), 1);
  assert.equal(fake.versions.length, 1);

  await uploadedId({ keepCopy: "true" });
  assert.equal(fake.versions.length, 2);

  // Another user's file never gives a warning.
  currentUser = ben;
  await uploadedId();
});

test("all mistakes are reported together and nothing is saved", async () => {
  const page = new File(["<html>"], "page.pdf", { type: "application/pdf" });
  const { status, body } = await upload(
    uploadRequest({ title: "", category: "Party", semester: "9" }, page),
  );
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(body.problems!).sort(), ["category", "file", "semester", "title"]);

  assert.deepEqual((await upload(uploadRequest({}, null))).body.problems, {
    file: "Choose a file.",
  });

  const program = new File([PDF], "program.exe", { type: "application/pdf" });
  const refused = await upload(uploadRequest({}, program));
  assert.match(refused.body.problems!.file, /format is not supported/);

  assert.equal(await countCertificates(), 0);
  assert.deepEqual(fake.requests, []); // The storage was never contacted.
});

test("a large upload is refused before it is read", async () => {
  for (const [size, expected] of [["99999999", 413], ["", 411]] as const) {
    const request = uploadRequest();
    request.headers.set("content-length", size);
    assert.equal((await upload(request)).status, expected);
    assert.equal(request.bodyUsed, false);
  }
  // One byte too many, with a request size that claims less.
  const big = new File([PDF.padEnd(policy.maxBytes + 1)], "big.pdf");
  assert.deepEqual((await upload(uploadRequest({}, big))).body.problems, {
    file: "This file is too large. The limit is 4 MB.",
  });
  assert.deepEqual(fake.requests, []);

  const notAForm = new Request(ORIGIN, {
    method: "POST",
    body: "{}",
    headers: { origin: ORIGIN, "content-length": "2" },
  });
  assert.equal((await upload(notAForm)).status, 400);
});

test("without a session, nothing is possible", async () => {
  const id = await uploadedId();
  currentUser = null;
  assert.equal((await upload()).status, 401);
  for (const open of [handlers().download, handlers().preview]) {
    const response = await open(id);
    assert.equal(response.status, 401);
    assert.equal(response.headers.get("location"), null);
  }
  assert.equal(await countCertificates(), 1);
});

test("another website cannot upload in the user's name", async () => {
  for (const origin of ["https://evil.example", null]) {
    const request = uploadRequest();
    request.headers.delete("origin");
    if (origin) request.headers.set("origin", origin);
    assert.equal((await upload(request)).status, 403);
  }
  assert.equal(await countCertificates(), 0);
});

test("the owner gets a temporary address of the original file", async () => {
  const response = await handlers().download(await uploadedId());
  assert.equal(response.status, 302);
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);

  const file = await fetch(response.headers.get("location")!);
  assert.equal(await file.text(), PDF);
  assert.match(file.headers.get("content-disposition") ?? "", /^attachment; filename="scan 1.pdf"/);
});

test("a preview shows the same file instead of saving it", async () => {
  const response = await handlers().preview(await uploadedId());
  assert.equal(response.status, 302);
  const file = await fetch(response.headers.get("location")!);
  assert.equal(await file.text(), PDF);
  assert.match(file.headers.get("content-disposition") ?? "", /^inline;/);
});

test("other users, unknown IDs and storage keys all look the same", async () => {
  const id = await uploadedId();
  const { storageKey } = await database.prisma.certificate.findFirstOrThrow();

  currentUser = ben;
  const answers = [];
  for (const asked of [id, randomUUID(), storageKey, "../x", ""]) {
    const response = await handlers().download(asked);
    assert.equal(response.status, 404);
    assert.equal(response.headers.get("location"), null);
    answers.push(await response.text());
    answers.push(await (await handlers().preview(asked)).text());
    assert.equal(await files.remove(ben, asked), false);
  }
  assert.equal(new Set(answers).size, 1);
  assert.equal(await countCertificates(), 1);
  assert.equal(fake.versions.length, 1);
});

test("deleting removes the file, the record and only its memberships", async () => {
  const id = await uploadedId();
  const kept = await uploadedId({ keepCopy: "true" });
  const collection = await database.prisma.certificateCollection.create({
    data: { userId: ana, name: "Mine", normalizedName: "mine" },
  });
  await database.prisma.collectionMembership.createMany({
    data: [id, kept].map((certificateId) => ({
      certificateId,
      collectionId: collection.id,
      userId: ana,
    })),
  });

  assert.equal(await files.remove(ana, id), true);
  assert.equal(fake.versions.length, 1);
  const left = await database.prisma.collectionMembership.findMany();
  assert.deepEqual(left.map((row) => row.certificateId), [kept]);
  assert.equal((await handlers().download(id)).status, 404);
});

test("a failed file deletion never deletes the record", async () => {
  const id = await uploadedId();
  const { storageKey } = await database.prisma.certificate.findFirstOrThrow();
  // An earlier simple delete has hidden the file, but its content is still there.
  fake.add({ key: storageKey });

  for (const kind of ["LIST", "DELETE"] as const) {
    for (const status of [403, 500]) {
      fake.failures[kind] = status;
      await assert.rejects(files.remove(ana, id), { name: "StorageError" });
      assert.equal(await countCertificates(), 1, `${kind} ${status}`);
      assert.equal(fake.versions.length, 2);
    }
    fake.failures[kind] = undefined;
  }

  // Trying again finishes the work, and a further try finds nothing to do.
  assert.equal(await files.remove(ana, id), true);
  assert.equal(await countCertificates(), 0);
  assert.deepEqual(fake.versions, []);
  assert.equal(await files.remove(ana, id), false);
});

test("a storage failure saves no record and is explained", async (t) => {
  const logs = captureLogs(t);
  fake.failures.PUT = 500;
  const { status, body } = await upload();
  assert.equal(status, 503);
  assert.match(body.message!, /not available right now/);
  assert.equal(await countCertificates(), 0);
  assert.deepEqual(logs, ["[certificates] File storage answered PUT with status 500."]);

  // Missing settings look the same to the user, and the log names the setting.
  const unset = createCertificateFiles(database.prisma, () => createStorage({}));
  assert.equal((await upload(uploadRequest(), { files: unset })).status, 503);
  assert.match(logs[1], /STORAGE_ENDPOINT is not set/);
});

test("a database failure leaves no file and no private details in the log", async (t) => {
  const logs = captureLogs(t);
  // The account disappears during the upload.
  currentUser = randomUUID();
  const { status, body } = await upload(uploadRequest({ title: "Secret title" }));
  assert.equal(status, 500);
  assert.deepEqual(fake.requests, ["PUT", "LIST", "DELETE", "LIST"]);
  assert.equal(fake.versions.length, 0);
  assert.deepEqual(logs, ["[certificates] Request failed (P2003)."]);
  assert.ok(!JSON.stringify(body).includes("Secret title"));
});

/** The real database, except that some certificate actions behave as given. */
function withCertificate(changes: Record<string, (data: never) => Promise<unknown>>) {
  const certificate = new Proxy(database.prisma.certificate, {
    get: (target, name) => changes[String(name)] ?? Reflect.get(target, name),
  });
  const prisma = new Proxy(database.prisma, {
    get: (target, name) =>
      name === "certificate" ? certificate : Reflect.get(target, name),
  });
  return { files: createCertificateFiles(prisma, () => fake.storage) };
}

test("a lost answer from the database does not lose a saved certificate", async () => {
  const { status, body } = await upload(
    uploadRequest(),
    withCertificate({
      create: async (data) => {
        await database.prisma.certificate.create(data);
        throw new Error("Connection lost");
      },
    }),
  );
  assert.equal(status, 201);
  assert.equal(fake.versions.length, 1);
  assert.equal((await handlers().download(body.certificate!.id)).status, 302);
});

test("cleaning up is tried twice, and a leftover file is reported", async (t) => {
  const logs = captureLogs(t);
  const { status } = await upload(
    uploadRequest(),
    withCertificate({
      create: async () => {
        fake.failures.DELETE = 500;
        throw new Error("Connection lost");
      },
    }),
  );
  assert.equal(status, 500);
  assert.deepEqual(fake.requests, ["PUT", "LIST", "DELETE", "LIST", "DELETE"]);
  assert.match(logs[0], /file without a record may be left/);
  assert.equal(await countCertificates(), 0);
});
