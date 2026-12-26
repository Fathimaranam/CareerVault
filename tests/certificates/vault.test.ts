import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, beforeEach, test } from "node:test";
import type { Prisma } from "@/generated/prisma/client";
import { createCollectionHandlers } from "@/lib/certificates/collection-handlers";
import { readFilters } from "@/lib/certificates/filters";
import { createVault } from "@/lib/certificates/vault";
import { startTestDatabase } from "../helpers/test-database";

// Checks the list, the filters and the collections with a temporary database.

const ORIGIN = "http://localhost:3000";

let database: Awaited<ReturnType<typeof startTestDatabase>>;
let vault: ReturnType<typeof createVault>;
let ana: string;
let ben: string;
let currentUser: string | null;

before(async () => {
  database = await startTestDatabase({ maxConnections: 5 });
  vault = createVault(database.prisma);
});
after(() => database.stop());
beforeEach(async () => {
  await database.clear();
  const add = async (email: string) =>
    (await database.prisma.user.create({ data: { name: "Person", email } })).id;
  ana = await add("ana@example.com");
  ben = await add("ben@example.com");
  currentUser = ana;
});

let files = 0;
async function addCertificate(
  userId: string,
  title: string,
  changes: Partial<Prisma.CertificateUncheckedCreateInput> = {},
) {
  const { id } = await database.prisma.certificate.create({
    data: {
      userId,
      title,
      category: "COURSE",
      originalFileName: "scan.pdf",
      mimeType: "application/pdf",
      sizeBytes: 10,
      sha256: "a".repeat(64),
      storageKey: `secret-key-${files++}`,
      // The order of adding must not depend on the speed of the test.
      createdAt: new Date(Date.UTC(2026, 0, 1, 0, 0, files)),
      ...changes,
    },
  });
  return id;
}

async function addCollection(userId: string, name: string) {
  const collection = await vault.createCollection(userId, name);
  assert.ok(typeof collection !== "string");
  return collection.id;
}

const titles = async (userId: string, params: Record<string, string> = {}) =>
  (await vault.listCertificates(userId, readFilters(params))).map((c) => c.title);

const handlers = () =>
  createCollectionHandlers({
    getUser: async () => (currentUser ? { id: currentUser } : null),
    vault,
    origin: ORIGIN,
  });

function request(body?: unknown, origin = ORIGIN) {
  const text = typeof body === "string" ? body : JSON.stringify(body ?? {});
  return new Request(`${ORIGIN}/api/collections`, {
    method: "POST",
    headers: { origin, "content-length": `${Buffer.byteLength(text)}` },
    body: text,
  });
}

test("the list shows only the user's own certificates, the last added first", async () => {
  await addCertificate(ana, "First");
  await addCertificate(ana, "Second");
  await addCertificate(ben, "Of Ben");
  assert.deepEqual(await titles(ana), ["Second", "First"]);
  assert.deepEqual(await titles(ben), ["Of Ben"]);
  assert.equal(await vault.hasCertificates(ana), true);
  assert.equal(await vault.hasCertificates(randomUUID()), false);
});

test("lists and details never hold the storage key or the fingerprint", async () => {
  const id = await addCertificate(ana, "First");
  for (const result of [
    await vault.listCertificates(ana, readFilters({})),
    await vault.getCertificate(ana, id),
  ]) {
    assert.doesNotMatch(JSON.stringify(result), /secret-key|storageKey|sha256|aaaa/);
  }
});

test("the search looks for every word in the title or the issuer", async () => {
  await addCertificate(ana, "Python Basics", { issuer: "Example University" });
  await addCertificate(ana, "Advanced Python");
  await addCertificate(ana, "100% Attendance_Award");
  await addCertificate(ana, "മലയാളം പ്രസംഗം");

  assert.deepEqual(await titles(ana, { q: "PYTHON" }), ["Advanced Python", "Python Basics"]);
  assert.deepEqual(await titles(ana, { q: " university   python " }), ["Python Basics"]);
  assert.deepEqual(await titles(ana, { q: "python java" }), []);
  assert.deepEqual(await titles(ana, { q: "പ്രസംഗം" }), ["മലയാളം പ്രസംഗം"]);
  // These characters have a special meaning in database searches.
  assert.deepEqual(await titles(ana, { q: "%" }), ["100% Attendance_Award"]);
  assert.deepEqual(await titles(ana, { q: "e_a" }), ["100% Attendance_Award"]);
  assert.deepEqual(await titles(ana, { q: "\\" }), []);
  assert.deepEqual(await titles(ana, { q: "' OR 1=1 --" }), []);
});

test("every filter works alone and together with the others", async () => {
  const both = await addCertificate(ana, "Both", { academicYear: 2024, semester: 3 });
  await addCertificate(ana, "Year only", { academicYear: 2024, category: "WORKSHOP" });
  await addCertificate(ana, "Semester only", { semester: 3 });
  await addCertificate(ana, "Neither");
  const collection = await addCollection(ana, "Mine");
  await vault.addToCollection(ana, collection, both);

  assert.deepEqual(await titles(ana, { year: "2024" }), ["Year only", "Both"]);
  assert.deepEqual(await titles(ana, { semester: "3" }), ["Semester only", "Both"]);
  assert.deepEqual(await titles(ana, { category: "WORKSHOP" }), ["Year only"]);
  assert.deepEqual(await titles(ana, { collection }), ["Both"]);
  assert.deepEqual(await titles(ana, { year: "2024", semester: "3", category: "COURSE", q: "bo", collection }), ["Both"]);
  assert.deepEqual(await titles(ana, { year: "2024", category: "OTHER" }), []);
  assert.deepEqual(await vault.listAcademicYears(ana), [2024]);
  assert.deepEqual(await vault.listAcademicYears(ben), []);
});

test("another user's collection as a filter shows nothing", async () => {
  await addCertificate(ana, "Mine");
  const id = await addCertificate(ben, "Of Ben");
  const collection = await addCollection(ben, "Of Ben");
  await vault.addToCollection(ben, collection, id);
  assert.deepEqual(await titles(ana, { collection }), []);
});

test("filters that make no sense are ignored", () => {
  const none = {
    q: "",
    category: undefined,
    year: undefined,
    semester: undefined,
    collection: undefined,
  };
  assert.deepEqual(readFilters({}), none);
  assert.deepEqual(
    readFilters({ q: ["a", "b"], category: "toString", year: "soon", semester: "9", collection: "x' OR" }),
    none,
  );
  assert.equal(readFilters({ q: "a\u0000b" }).q, "a b");
  assert.equal(readFilters({ q: "x".repeat(999) }).q.length, 200);
});

test("details are only for the owner", async () => {
  const id = await addCertificate(ana, "First");
  assert.equal((await vault.getCertificate(ana, id))?.title, "First");
  for (const [user, asked] of [[ben, id], [ana, randomUUID()], [ana, "new"], [ana, ""]]) {
    assert.equal(await vault.getCertificate(user, asked), null);
  }
});

test("a collection is created and renamed with a unique name", async () => {
  const created = await handlers().create(request({ name: "  My   Internships " }));
  assert.equal(created.status, 201);
  const { collection } = await created.json();
  assert.equal(collection.name, "My   Internships"); // Shown as it was typed.

  const again = await handlers().create(request({ name: "my internships" }));
  assert.equal(again.status, 409);
  assert.match((await again.json()).problems.name, /already have a collection/);

  // The same collection may change the capital letters of its own name.
  assert.equal((await handlers().rename(request({ name: "MY INTERNSHIPS" }), collection.id)).status, 200);
  await addCollection(ana, "Other");
  assert.equal((await handlers().rename(request({ name: " OTHER" }), collection.id)).status, 409);
  assert.deepEqual((await vault.listCollections(ana)).map((c) => c.name), ["MY INTERNSHIPS", "Other"]);

  // Two users can use the same name.
  currentUser = ben;
  assert.equal((await handlers().create(request({ name: "My Internships" }))).status, 201);
});

test("two requests at the same moment cannot create the same name", async () => {
  const answers = await Promise.all(
    ["Mine", "MINE", " mine "].map((name) => handlers().create(request({ name }))),
  );
  assert.deepEqual(answers.map((a) => a.status).sort(), [201, 409, 409]);
});

test("unusable names are refused", async () => {
  const bodies = [{ name: "  " }, { name: 5 }, {}, null, "not json", { name: "x".repeat(101) }, { name: "x".repeat(9999) }];
  for (const body of bodies) {
    const response = await handlers().create(request(body));
    assert.equal(response.status, 400);
    assert.ok((await response.json()).problems.name);
  }
  assert.equal((await handlers().create(request({ name: "x".repeat(100) }))).status, 201);
});

test("a certificate can be added to several collections and removed again", async () => {
  const id = await addCertificate(ana, "First");
  const one = await addCollection(ana, "One");
  const two = await addCollection(ana, "Two");
  for (const collection of [one, two, one]) {
    assert.equal((await handlers().add(request(), collection, id)).status, 200);
  }
  assert.deepEqual((await vault.listCollections(ana)).map((c) => c.count), [1, 1]);
  assert.deepEqual((await vault.getCertificate(ana, id))?.collectionIds.sort(), [one, two].sort());

  for (let i = 0; i < 2; i++) {
    assert.equal((await handlers().remove(request(), one, id)).status, 200);
  }
  assert.deepEqual((await vault.listCollections(ana)).map((c) => c.count), [0, 1]);
  assert.deepEqual(await titles(ana), ["First"]);
});

test("nobody can see or change another user's collections", async () => {
  const mine = await addCertificate(ana, "Mine");
  const collection = await addCollection(ana, "Mine");
  await vault.addToCollection(ana, collection, mine);

  currentUser = ben;
  const bens = await addCertificate(ben, "Of Ben");
  const bensCollection = await addCollection(ben, "Of Ben");
  assert.equal((await handlers().rename(request({ name: "x" }), collection)).status, 404);
  assert.equal((await handlers().rename(request({ name: "x" }), "no-id")).status, 404);
  for (const [to, what] of [[collection, bens], [bensCollection, mine], [collection, mine], ["x", "y"]]) {
    assert.equal((await handlers().add(request(), to, what)).status, 404);
    await handlers().remove(request(), to, what);
  }

  assert.deepEqual(await vault.listCollections(ana), [{ id: collection, name: "Mine", count: 1 }]);
  assert.deepEqual(await vault.listCollections(ben), [{ id: bensCollection, name: "Of Ben", count: 0 }]);
});

test("changes need a session and our own page", async () => {
  const id = await addCertificate(ana, "First");
  const collection = await addCollection(ana, "One");
  const all = (origin?: string) => [
    handlers().create(request({ name: "New" }, origin)),
    handlers().rename(request({ name: "New" }, origin), collection),
    handlers().add(request({}, origin), collection, id),
    handlers().remove(request({}, origin), collection, id),
  ];
  for (const response of await Promise.all(all("https://evil.example"))) {
    assert.equal(response.status, 403);
  }
  currentUser = null;
  for (const response of await Promise.all(all())) assert.equal(response.status, 401);
  assert.deepEqual(await vault.listCollections(ana), [{ id: collection, name: "One", count: 0 }]);
});
