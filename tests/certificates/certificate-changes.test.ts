import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { after, before, beforeEach, test, type TestContext } from "node:test";
import { certificateFilePolicy as policy } from "@/config/certificate-files";
import { ZIP_SIZE_HEADER } from "@/config/certificate-routes";
import type { Prisma } from "@/generated/prisma/client";
import { createCertificateFiles } from "@/lib/certificates/certificate-files";
import { createCollectionHandlers } from "@/lib/certificates/collection-handlers";
import { createCertificateHandlers } from "@/lib/certificates/request-handlers";
import { createVault } from "@/lib/certificates/vault";
import { startFakeStorage } from "../helpers/fake-storage";
import { readZip } from "../helpers/read-zip";
import { startTestDatabase } from "../helpers/test-database";

// Editing, deleting and ZIP downloads, with a temporary database and a storage
// on this computer.

const ORIGIN = "http://localhost:3000";
const MB = 1024 * 1024;

let database: Awaited<ReturnType<typeof startTestDatabase>>;
let fake: Awaited<ReturnType<typeof startFakeStorage>>;
let vault: ReturnType<typeof createVault>;
let ana: string;
let ben: string;
let currentUser: string | null;

before(async () => {
  database = await startTestDatabase({ maxConnections: 5 });
  fake = await startFakeStorage();
  vault = createVault(database.prisma);
});
after(async () => {
  await fake?.stop();
  await database?.stop();
});
beforeEach(async () => {
  await database.clear();
  fake.versions.length = 0;
  fake.requests.length = 0;
  for (const kind of ["GET", "PUT", "DELETE", "LIST"] as const) {
    fake.failures[kind] = undefined;
  }
  const add = async (email: string) =>
    (await database.prisma.user.create({ data: { name: "Person", email } })).id;
  ana = await add("ana@example.com");
  ben = await add("ben@example.com");
  currentUser = ana;
});

const getUser = async () => (currentUser ? { id: currentUser } : null);

const handlers = (prisma = database.prisma) =>
  createCertificateHandlers({
    getUser,
    files: createCertificateFiles(prisma, () => fake.storage),
    vault,
    policy,
    origin: ORIGIN,
  });
const collectionHandlers = () =>
  createCollectionHandlers({ getUser, vault, origin: ORIGIN });

let added = 0;
async function addCertificate(
  userId: string,
  title: string,
  changes: Partial<Prisma.CertificateUncheckedCreateInput> = {},
) {
  const content = Buffer.from(`%PDF of ${title}`);
  const storageKey = `users/${userId}/certificates/${randomUUID()}`;
  fake.add({ key: storageKey, content });
  const { id } = await database.prisma.certificate.create({
    data: {
      userId,
      title,
      category: "COURSE",
      originalFileName: "scan.pdf",
      mimeType: "application/pdf",
      sizeBytes: content.length,
      sha256: createHash("sha256").update(content).digest("hex"),
      storageKey,
      // The order of adding must not depend on the speed of the test.
      createdAt: new Date(Date.UTC(2026, 0, 1, 0, 0, added++)),
      ...changes,
    },
  });
  return { id, storageKey };
}

async function addCollection(userId: string, name: string, ...ids: string[]) {
  const collection = await vault.createCollection(userId, name);
  assert.ok(typeof collection !== "string");
  for (const id of ids) {
    assert.ok(await vault.addToCollection(userId, collection.id, id));
  }
  return collection.id;
}

const findRow = (id: string) =>
  database.prisma.certificate.findUniqueOrThrow({
    where: { id },
    include: { memberships: true },
  });
const countCertificates = () => database.prisma.certificate.count();

const deletion = (origin = ORIGIN) =>
  new Request(ORIGIN, { method: "DELETE", headers: { origin } });

function edit(fields: Record<string, string>, origin = ORIGIN) {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return new Request(ORIGIN, {
    method: "PATCH",
    headers: { origin, "content-length": "500" },
    body: form,
  });
}

function select(ids: unknown, origin = ORIGIN) {
  const text = JSON.stringify({ ids });
  return new Request(ORIGIN, {
    method: "POST",
    headers: { origin, "content-length": `${Buffer.byteLength(text)}` },
    body: text,
  });
}

function captureLogs(t: TestContext) {
  const lines: string[] = [];
  t.mock.method(console, "error", (...values: unknown[]) => {
    lines.push(values.map(String).join(" "));
  });
  return lines;
}

/** Nothing may arrive that a program could take for a ZIP. */
async function assertNoZip(response: Response, status: number, text: RegExp) {
  assert.equal(response.status, status);
  assert.match(response.headers.get("content-type") ?? "", /json/);
  assert.match((await response.json()).message, text);
}

// ----- Editing -----

test("editing changes every detail, but not the file or its collections", async () => {
  const { id } = await addCertificate(ana, "Old");
  await addCollection(ana, "Mine", id);
  const old = await findRow(id);

  const response = await handlers().edit(
    edit({
      title: "  New   title ",
      category: "WORKSHOP",
      issuer: "Example University",
      issueDate: "2024-06",
      academicYear: "2024",
      semester: "3",
      // Nobody can choose these values.
      userId: ben,
      storageKey: "users/other/file",
      originalFileName: "other.exe",
    }),
    id,
  );
  assert.equal(response.status, 200);

  const row = await findRow(id);
  assert.deepEqual(row, {
    ...old,
    title: row.title,
    category: "WORKSHOP",
    issuer: "Example University",
    issueDate: new Date("2024-06-01"),
    issueDatePrecision: "MONTH",
    academicYear: 2024,
    semester: 3,
    updatedAt: row.updatedAt,
  });
  assert.match(row.title, /^New +title$/);
  assert.equal(row.memberships.length, 1);
  assert.deepEqual(fake.requests, []); // The storage was never contacted.
});

test("optional details can be emptied again", async () => {
  const { id } = await addCertificate(ana, "Old", {
    issuer: "Someone",
    issueDate: new Date("2024-06-15"),
    issueDatePrecision: "DAY",
    academicYear: 2024,
    semester: 3,
  });
  assert.equal((await handlers().edit(edit({ title: "Old", category: "COURSE" }), id)).status, 200);
  const { issuer, issueDate, issueDatePrecision, academicYear, semester } = await findRow(id);
  assert.deepEqual([issuer, issueDate, issueDatePrecision, academicYear, semester], Array(5).fill(null));
});

test("wrong details are explained together and change nothing", async () => {
  const { id } = await addCertificate(ana, "Old");
  const old = await findRow(id);
  const response = await handlers().edit(
    edit({ title: " ", category: "Party", issueDate: "2024-13", semester: "9", academicYear: "soon" }),
    id,
  );
  assert.equal(response.status, 400);
  assert.deepEqual(Object.keys((await response.json()).problems).sort(), [
    "academicYear", "category", "issueDate", "semester", "title",
  ]);

  const huge = edit({ title: "New", category: "COURSE" });
  huge.headers.set("content-length", `${MB}`);
  assert.equal((await handlers().edit(huge, id)).status, 400);
  assert.equal(huge.bodyUsed, false);
  assert.deepEqual(await findRow(id), old);
});

// ----- Ownership and sessions, for every change -----

test("another user's certificates and collections cannot be changed", async () => {
  const { id } = await addCertificate(ana, "Of Ana");
  const collection = await addCollection(ana, "Of Ana", id);
  const old = await findRow(id);

  currentUser = ben;
  const answers: Record<string, Set<string>> = {};
  // The same words for a foreign ID, an unknown one and nonsense.
  for (const asked of [id, collection, randomUUID(), "../x", ""]) {
    for (const [what, response] of Object.entries({
      edit: await handlers().edit(edit({ title: "Stolen", category: "OTHER" }), asked),
      remove: await handlers().remove(deletion(), asked),
      zip: await handlers().zip(select([asked])),
      collection: await collectionHandlers().removeCollection(deletion(), asked),
    })) {
      assert.equal(response.status, 404, `${what} ${asked}`);
      (answers[what] ??= new Set()).add(await response.text());
    }
  }
  for (const texts of Object.values(answers)) assert.equal(texts.size, 1);
  assert.deepEqual(await findRow(id), old);
  assert.equal((await vault.listCollections(ana)).length, 1);
  assert.deepEqual(fake.requests, []);
});

test("changes and ZIPs need a session and our own page", async () => {
  const { id } = await addCertificate(ana, "Of Ana");
  const collection = await addCollection(ana, "Of Ana", id);
  const all = (origin?: string) =>
    Promise.all([
      handlers().edit(edit({ title: "x", category: "OTHER" }, origin), id),
      handlers().remove(deletion(origin), id),
      handlers().zip(select([id], origin)),
      collectionHandlers().removeCollection(deletion(origin), collection),
    ]);
  for (const { status } of await all("https://evil.example")) assert.equal(status, 403);
  currentUser = null;
  for (const { status } of await all()) assert.equal(status, 401);
  assert.equal((await findRow(id)).title, "Of Ana");
  assert.deepEqual(fake.requests, []);
});

// ----- Deleting certificates -----

test("deleting keeps collections, other certificates and the Career Profile", async () => {
  const { id, storageKey } = await addCertificate(ana, "Goes");
  const { id: kept } = await addCertificate(ana, "Stays");
  const collection = await addCollection(ana, "Mine", id, kept);
  await database.prisma.skill.create({
    data: { userId: ana, name: "Python", normalizedName: "python", sourceType: "CERTIFICATE" },
  });
  // B2 may keep an older version and a marker of the same file.
  fake.add({ key: storageKey, content: Buffer.from("older") });
  fake.add({ key: storageKey });

  assert.equal((await handlers().remove(deletion(), id)).status, 200);
  assert.equal(fake.versions.length, 1);
  assert.notEqual(fake.versions[0].key, storageKey);
  assert.deepEqual(await vault.listCollections(ana), [{ id: collection, name: "Mine", count: 1 }]);
  assert.equal(await vault.getCertificate(ana, id), null);
  const skill = await database.prisma.skill.findFirstOrThrow();
  assert.deepEqual([skill.name, skill.sourceType], ["Python", "CERTIFICATE"]);
});

test("if the storage fails, the certificate and its collections come back", async (t) => {
  const logs = captureLogs(t);
  const { id } = await addCertificate(ana, "Title");
  await addCollection(ana, "Mine", id);
  const old = await findRow(id);

  for (const kind of ["LIST", "DELETE"] as const) {
    fake.failures[kind] = 500;
    const response = await handlers().remove(deletion(), id);
    assert.equal(response.status, 503);
    assert.match((await response.json()).message, /not available right now/);
    assert.deepEqual(await findRow(id), old);
    assert.equal(fake.versions.length, 1);
    fake.failures[kind] = undefined;
  }
  assert.ok(logs.length === 2 && !/users\/|Title/.test(logs.join()));

  assert.equal((await handlers().remove(deletion(), id)).status, 200);
  assert.equal(fake.versions.length, 0);
});

test("a certificate whose file is already gone can still be deleted", async () => {
  const { id } = await addCertificate(ana, "Title");
  fake.versions.length = 0;
  assert.equal((await handlers().remove(deletion(), id)).status, 200);
  assert.equal(await countCertificates(), 0);
});

test("two deletions at the same moment delete once", async () => {
  const { id } = await addCertificate(ana, "Title");
  const answers = await Promise.all([1, 2].map(() => handlers().remove(deletion(), id)));
  assert.deepEqual(answers.map((a) => a.status).sort(), [200, 404]);
  assert.equal(await countCertificates(), 0);
  assert.equal(fake.versions.length, 0);
});

/** The real database, except that it undoes a transaction in its last moment. */
function withFailingCommit(deleteMany?: () => Promise<never>) {
  const real = database.prisma;
  return new Proxy(real, {
    get(target, name) {
      if (name === "$transaction") {
        return (work: (tx: Prisma.TransactionClient) => Promise<unknown>) =>
          real.$transaction(async (transaction) => {
            await work(transaction);
            throw new Error("Connection lost");
          });
      }
      if (name === "certificate" && deleteMany) {
        return new Proxy(real.certificate, {
          get: (table, action) =>
            action === "deleteMany" ? deleteMany : Reflect.get(table, action),
        });
      }
      return Reflect.get(target, name);
    },
  });
}

test("if only the database's last step fails, the record is deleted again", async () => {
  const { id } = await addCertificate(ana, "Title");
  assert.equal((await handlers(withFailingCommit()).remove(deletion(), id)).status, 200);
  assert.equal(await countCertificates(), 0);
  assert.equal(fake.versions.length, 0);
});

test("if the database stays away, trying again finishes the deletion", async (t) => {
  captureLogs(t);
  const { id } = await addCertificate(ana, "Title");
  const broken = withFailingCommit(async () => {
    throw new Error("Connection lost");
  });
  assert.equal((await handlers(broken).remove(deletion(), id)).status, 500);
  assert.equal(await countCertificates(), 1);
  assert.equal((await handlers().remove(deletion(), id)).status, 200);
  assert.equal(await countCertificates(), 0);
});

// ----- Deleting collections -----

test("deleting a collection keeps its certificates and their other collections", async () => {
  const { id } = await addCertificate(ana, "Title");
  const goes = await addCollection(ana, "Goes", id);
  const stays = await addCollection(ana, "Stays", id);
  assert.equal((await collectionHandlers().removeCollection(deletion(), goes)).status, 200);

  assert.deepEqual(await vault.listCollections(ana), [{ id: stays, name: "Stays", count: 1 }]);
  assert.deepEqual((await vault.getCertificate(ana, id))?.collectionIds, [stays]);
  assert.equal((await collectionHandlers().removeCollection(deletion(), goes)).status, 404);
  assert.deepEqual(fake.requests, []);
  // The name is free again.
  await addCollection(ana, "goes");
});

// ----- ZIP -----

test("a ZIP holds exactly the selected originals with unique names", async () => {
  const one = await addCertificate(ana, "One");
  const two = await addCertificate(ana, "Two");
  await addCertificate(ana, "Not selected");
  const three = await addCertificate(ana, "Three", { originalFileName: "റിസൽട്ട്.pdf" });

  // Selected twice is still one file.
  const response = await handlers().zip(select([three.id, one.id, two.id, one.id]));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "application/zip");
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);
  assert.match(response.headers.get("content-disposition") ?? "", /^attachment; filename="[\w-]+\.zip"$/);

  const zip = Buffer.from(await response.arrayBuffer());
  assert.equal(`${zip.length}`, response.headers.get(ZIP_SIZE_HEADER));
  assert.deepEqual(readZip(zip).map(({ name, content }) => [name, content.toString()]), [
    ["scan.pdf", "%PDF of One"],
    ["scan (2).pdf", "%PDF of Two"],
    ["റിസൽട്ട്.pdf", "%PDF of Three"],
  ]);
  assert.ok(!zip.includes("users/"), "no storage key in the ZIP");

  // The saved names and files are still the originals.
  assert.equal((await findRow(two.id)).originalFileName, "scan.pdf");
  assert.equal(fake.versions.length, 4);
  assert.deepEqual(new Set(fake.requests), new Set(["GET"]));
});

test("one certificate that is not the user's stops the whole ZIP", async () => {
  const mine = await addCertificate(ana, "Mine");
  const foreign = await addCertificate(ben, "Secret of Ben");
  for (const other of [foreign.id, randomUUID(), foreign.storageKey]) {
    await assertNoZip(await handlers().zip(select([mine.id, other])), 404, /no ZIP was made/);
  }
  assert.deepEqual(fake.requests, []);
});

test("a missing or damaged file stops the ZIP and is named", async () => {
  const one = await addCertificate(ana, "One");
  const two = await addCertificate(ana, "Two");
  const file = fake.versions.find((version) => version.key === two.storageKey)!;

  file.content = Buffer.from("%PDF of Twx");
  await assertNoZip(await handlers().zip(select([one.id, two.id])), 502, /“Two” is missing or damaged/);
  fake.versions.splice(fake.versions.indexOf(file), 1);
  await assertNoZip(await handlers().zip(select([one.id, two.id])), 502, /“Two” is missing or damaged/);

  // Without it, the ZIP works.
  assert.equal((await handlers().zip(select([one.id]))).status, 200);
});

test("a storage failure makes no ZIP", async (t) => {
  const logs = captureLogs(t);
  const { id } = await addCertificate(ana, "One");
  for (const status of [403, 500]) {
    fake.failures.GET = status;
    await assertNoZip(await handlers().zip(select([id])), 503, /not available right now/);
  }
  assert.equal(logs[1], "[certificates] File storage answered GET with status 500.");
});

test("the limits count files and saved sizes, before any file is read", async () => {
  const unknown = Array.from({ length: 101 }, () => randomUUID());
  await assertNoZip(await handlers().zip(select(unknown)), 413, /at most 100 certificates/);

  const ids = [];
  for (let i = 0; i < 26; i++) {
    ids.push((await addCertificate(ana, `Big ${i}`, { sizeBytes: 4 * MB })).id);
  }
  await assertNoZip(await handlers().zip(select(ids)), 413, /100 MB in total/);
  assert.deepEqual(fake.requests, []);
  assert.equal((await handlers().zip(select(ids.slice(1)))).status, 200);
});

test("100 files fit into one ZIP", async () => {
  const ids = [];
  for (let i = 0; i < 100; i++) ids.push((await addCertificate(ana, `No. ${i}`)).id);
  const response = await handlers().zip(select(ids));
  const files = readZip(Buffer.from(await response.arrayBuffer()));
  assert.equal(new Set(files.map((file) => file.name)).size, 100);
  files.forEach((file, i) => assert.equal(file.content.toString(), `%PDF of No. ${i}`));
});

test("a request without a usable selection is refused", async () => {
  for (const ids of [undefined, null, "x", {}, [], [5], [null]]) {
    await assertNoZip(await handlers().zip(select(ids)), 400, /Select at least one/);
  }
  const huge = select([randomUUID()]);
  huge.headers.set("content-length", `${MB}`);
  await assertNoZip(await handlers().zip(huge), 400, /Select at least one/);
});
