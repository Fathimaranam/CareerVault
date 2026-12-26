import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import type { Prisma } from "@/generated/prisma/client";
import { normalizeName } from "@/lib/normalize-name";
import { startTestDatabase } from "../helpers/test-database";

// These tests check the rules that the database itself enforces, whichever
// code writes to it.

let database: Awaited<ReturnType<typeof startTestDatabase>>;
let ana: string;
let ben: string;
let files = 0;

before(async () => {
  // Prisma opens a new connection after a refused query, before the old one has
  // closed. So one connection is not enough here.
  database = await startTestDatabase({ maxConnections: 5 });
});
after(() => database.stop());
beforeEach(async () => {
  await database.clear();
  ana = await createUser("ana@example.com");
  ben = await createUser("ben@example.com");
});

async function createUser(email: string) {
  const user = await database.prisma.user.create({
    data: { name: "Person", email },
  });
  return user.id;
}

const createCertificate = (
  userId: string,
  changes: Partial<Prisma.CertificateUncheckedCreateInput> = {},
) =>
  database.prisma.certificate.create({
    data: {
      userId,
      title: "Web basics",
      category: "COURSE",
      originalFileName: "scan 1.pdf",
      mimeType: "application/pdf",
      sizeBytes: 2048,
      sha256: "a".repeat(64),
      storageKey: `test/${files++}`,
      ...changes,
    },
  });

const createCollection = (userId: string, name: string) =>
  database.prisma.certificateCollection.create({
    data: { userId, name, normalizedName: normalizeName(name) },
  });

const connect = (userId: string, certificateId: string, collectionId: string) =>
  database.prisma.collectionMembership.create({
    data: { userId, certificateId, collectionId },
  });

test("a certificate needs only a title, a category and its file", async () => {
  const saved = await createCertificate(ana);
  for (const field of ["issuer", "issueDate", "academicYear", "semester"] as const) {
    assert.equal(saved[field], null, field);
  }
  assert.equal(saved.originalFileName, "scan 1.pdf");

  const missing = { title: undefined, category: undefined };
  for (const [field, value] of Object.entries(missing)) {
    await assert.rejects(createCertificate(ana, { [field]: value }), field);
  }
});

test("there are exactly the eight approved categories", async () => {
  const { CertificateCategory } = await import("@/generated/prisma/client");
  assert.deepEqual(Object.keys(CertificateCategory), [
    "COURSE",
    "WORKSHOP",
    "INTERNSHIP",
    "COMPETITION",
    "ACHIEVEMENT",
    "CONFERENCE",
    "VOLUNTEERING",
    "OTHER",
  ]);
});

test("academic year and semester do not need each other", async () => {
  assert.equal((await createCertificate(ana, { semester: 8 })).semester, 8);
  assert.equal(
    (await createCertificate(ana, { academicYear: 2024 })).academicYear,
    2024,
  );
  for (const semester of [0, 9]) {
    await assert.rejects(createCertificate(ana, { semester }), /semester_1_to_8/);
  }
  await assert.rejects(createCertificate(ana, { academicYear: 24 }), /is_a_year/);
});

test("an issue date is stored with how exactly it is known", async () => {
  const issueDate = new Date("2024-06-01");
  await createCertificate(ana, { issueDate, issueDatePrecision: "MONTH" });

  await assert.rejects(createCertificate(ana, { issueDate }), /has_precision/);
  await assert.rejects(
    createCertificate(ana, { issueDate, issueDatePrecision: "YEAR" }),
    /matches_precision/,
  );
});

test("impossible file details are refused", async () => {
  await assert.rejects(createCertificate(ana, { sizeBytes: 0 }), /sizeBytes/);
  for (const sha256 of ["", "A".repeat(64), "a".repeat(63)]) {
    await assert.rejects(createCertificate(ana, { sha256 }), /sha256_format/);
  }
  await createCertificate(ana, { storageKey: "test/same" });
  await assert.rejects(createCertificate(ben, { storageKey: "test/same" }), {
    code: "P2002",
  });
});

test("exact copies can be kept and are found per user", async () => {
  const sha256 = "b".repeat(64);
  await createCertificate(ana, { sha256 });
  await createCertificate(ana, { sha256 });

  const copiesOf = (userId: string) =>
    database.prisma.certificate.count({ where: { userId, sha256 } });
  assert.equal(await copiesOf(ana), 2);
  assert.equal(await copiesOf(ben), 0);
});

test("names are compared without capital letters and extra spaces", () => {
  for (const name of ["Internship Applications", "  internship   APPLICATIONS ", "Internship\u00a0Applications"]) {
    assert.equal(normalizeName(name), "internship applications");
  }
  assert.equal(normalizeName("Re\u0301sume\u0301"), normalizeName("Résumé"));
  assert.notEqual(normalizeName("Semester 1"), normalizeName("Semester1"));
});

test("collection names are unique for each user only", async () => {
  await createCollection(ana, "My Best");
  await assert.rejects(createCollection(ana, " my  BEST "), { code: "P2002" });
  await createCollection(ben, "My Best");
});

test("a certificate can be in several collections, once in each", async () => {
  const { id } = await createCertificate(ana);
  const first = await createCollection(ana, "First");
  const second = await createCollection(ana, "Second");
  await connect(ana, id, first.id);
  await connect(ana, id, second.id);
  await assert.rejects(connect(ana, id, first.id), { code: "P2002" });

  // Deleting a collection keeps the certificate and its other collections.
  await database.prisma.certificateCollection.delete({ where: { id: first.id } });
  const kept = await database.prisma.certificate.findUniqueOrThrow({
    where: { id },
    include: { memberships: true },
  });
  assert.deepEqual(kept.memberships.map((m) => m.collectionId), [second.id]);
});

test("deleting a certificate removes only its own memberships", async () => {
  const removed = await createCertificate(ana);
  const kept = await createCertificate(ana);
  const collection = await createCollection(ana, "First");
  await connect(ana, removed.id, collection.id);
  await connect(ana, kept.id, collection.id);

  await database.prisma.certificate.delete({ where: { id: removed.id } });
  const left = await database.prisma.certificateCollection.findUniqueOrThrow({
    where: { id: collection.id },
    include: { memberships: true },
  });
  assert.deepEqual(left.memberships.map((m) => m.certificateId), [kept.id]);
});

test("certificates and collections of different users cannot be connected", async () => {
  const certificate = await createCertificate(ana);
  const collection = await createCollection(ben, "Ben's");
  for (const userId of [ana, ben]) {
    await assert.rejects(connect(userId, certificate.id, collection.id), {
      code: "P2003",
    });
  }
  assert.equal(await database.prisma.collectionMembership.count(), 0);
});

test("deleting an account removes its vault and nobody else's", async () => {
  for (const user of [ana, ben]) {
    const certificate = await createCertificate(user);
    const collection = await createCollection(user, "Mine");
    await connect(user, certificate.id, collection.id);
  }
  await database.prisma.user.delete({ where: { id: ana } });

  const { certificate, certificateCollection, collectionMembership } =
    database.prisma;
  assert.equal(await certificate.count(), 1);
  assert.equal(await certificateCollection.count(), 1);
  assert.equal(await collectionMembership.count(), 1);
});
