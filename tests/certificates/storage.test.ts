import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { after, before, beforeEach, test } from "node:test";
import { createStorage } from "@/lib/storage";
import type { StorageError } from "@/lib/storage/file-storage";
import { FILE_URL_SECONDS } from "@/lib/storage/s3-storage";
import { SECRET_KEY, startFakeStorage } from "../helpers/fake-storage";

let fake: Awaited<ReturnType<typeof startFakeStorage>>;
before(async () => {
  fake = await startFakeStorage();
});
after(() => fake.stop());
beforeEach(() => {
  fake.versions.length = 0;
  fake.requests.length = 0;
  fake.failures.PUT = fake.failures.DELETE = fake.failures.LIST = undefined;
});

const content = new TextEncoder().encode("%PDF-example");
const file = {
  key: "users/1/certificates/2",
  content,
  mimeType: "application/pdf",
  sha256: createHash("sha256").update(content).digest("hex"),
};
const download = {
  purpose: "download" as const,
  key: file.key,
  fileName: "scan.pdf",
  mimeType: file.mimeType,
};

test("a file is stored, downloaded unchanged and removed", async () => {
  await fake.storage.store(file);
  assert.equal(fake.versions[0].mimeType, "application/pdf");

  const url = await fake.storage.createFileUrl(download);
  const response = await fetch(url);
  assert.equal(response.status, 200);
  assert.deepEqual(new Uint8Array(await response.arrayBuffer()), content);

  await fake.storage.remove(file.key);
  await fake.storage.remove(file.key); // Repeating is safe.
  assert.deepEqual(fake.versions, []);
});

test("the fake storage keeps a hidden file after a simple delete, like B2", async () => {
  await fake.storage.store(file);
  // The storage then answers "not implemented", so remove() sends a simple delete.
  fake.failures.LIST = 501;
  await fake.storage.remove(file.key);
  assert.deepEqual(fake.requests, ["PUT", "LIST", "DELETE"]);
  const url = await fake.storage.createFileUrl(download);
  assert.equal((await fetch(url)).status, 404);
  assert.equal(fake.versions.length, 2);

  // The normal way also removes a file that was only hidden before.
  fake.failures.LIST = undefined;
  await fake.storage.remove(file.key);
  assert.deepEqual(fake.versions, []);
});

test("removing deletes every version and marker, but no other file", async () => {
  for (let i = 0; i < 3; i++) {
    await fake.storage.store(file);
    fake.add({ key: file.key });
  }
  const others = [`${file.key}-other`, `${file.key}/x`, "users/1/certificates/1"];
  for (const key of others) await fake.storage.store({ ...file, key });

  await fake.storage.remove(file.key);
  assert.deepEqual(fake.versions.map((v) => v.key).sort(), others.sort());
});

test("removing the same file twice at once works", async () => {
  await fake.storage.store(file);
  await fake.storage.store(file);
  await Promise.all([fake.storage.remove(file.key), fake.storage.remove(file.key)]);
  assert.deepEqual(fake.versions, []);
});

test("removing never claims success while something may be left", async (t) => {
  await fake.storage.store(file);
  // The storage says yes, but the version is still in the next list.
  fake.failures.DELETE = 204;
  await assert.rejects(fake.storage.remove(file.key), /still has versions/);
  fake.failures.DELETE = undefined;

  const lists = {
    "another kind of answer": "<ListBucketResult></ListBucketResult>",
    "a web page": "<html></html>",
    "no version ID": `<ListVersionsResult><Version><Key>${file.key}</Key></Version></ListVersionsResult>`,
  };
  const fetch = t.mock.method(globalThis, "fetch");
  for (const [what, text] of Object.entries(lists)) {
    fetch.mock.mockImplementation(async () => new Response(text));
    await assert.rejects(fake.storage.remove(file.key), /unreadable list/, what);
  }
  assert.equal(fake.versions.length, 1);
});

test("a file that was damaged on the way is refused", async () => {
  await assert.rejects(fake.storage.store({ ...file, sha256: "0".repeat(64) }), {
    name: "StorageError",
    problem: "refused",
  });
});

test("files are private: only the exact signed address works", async () => {
  await fake.storage.store(file);
  assert.equal((await fetch(fake.address + file.key)).status, 403);

  const url = await fake.storage.createFileUrl(download);
  assert.ok(!url.includes(SECRET_KEY));
  const changed = {
    file: url.replace("certificates/2", "certificates/3"),
    time: url.replace(/X-Amz-Expires=\d+/, "X-Amz-Expires=604800"),
    name: url.replace("scan.pdf", "page.html"),
  };
  for (const [what, address] of Object.entries(changed)) {
    assert.notEqual(address, url);
    assert.equal((await fetch(address)).status, 403, what);
  }
  assert.equal((await fetch(url, { method: "DELETE" })).status, 403);
});

test("a download address stops working after five minutes", async (t) => {
  assert.equal(FILE_URL_SECONDS, 300);
  await fake.storage.store(file);
  const url = await fake.storage.createFileUrl(download);
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() + 299_000 - 1000 });
  assert.equal((await fetch(url)).status, 200);
  t.mock.timers.tick(3000);
  assert.equal((await fetch(url)).status, 403);
});

test("a download keeps the original name and is never opened as a page", async () => {
  await fake.storage.store(file);
  const names = ["my scan + 1.pdf", 'a"b\\c.pdf', "റിസൽട്ട് (2)*'é.pdf", "x\r\nset-cookie: a=b.pdf"];
  for (const fileName of names) {
    const url = await fake.storage.createFileUrl({ ...download, fileName });
    const response = await fetch(url);
    assert.equal(response.status, 200, fileName);
    assert.equal(response.headers.get("set-cookie"), null);
    const header = response.headers.get("content-disposition") ?? "";
    const parts = /^attachment; filename="([^"\\]*)"; filename\*=UTF-8''([\w.~%!-]+)$/.exec(header);
    assert.ok(parts, header);
    assert.equal(decodeURIComponent(parts[2]), fileName);
  }
});

test("a preview opens in the browser, with the type that we checked", async () => {
  await fake.storage.store(file);
  const url = await fake.storage.createFileUrl({ ...download, purpose: "preview" });
  const response = await fetch(url);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-disposition") ?? "", /^inline; filename="scan.pdf"/);
  assert.equal(response.headers.get("content-type"), "application/pdf");
  // A preview address cannot be turned into another one.
  assert.equal((await fetch(url.replace("inline", "attachment"))).status, 403);
});

test("failures are explained without secrets, keys or addresses", async () => {
  const check = (problem: string) => (error: StorageError) => {
    assert.equal(error.name, "StorageError");
    assert.equal(error.problem, problem);
    assert.equal(error.cause, undefined);
    for (const secret of [SECRET_KEY, file.key, "127.0.0.1", "test-access-key"]) {
      assert.ok(!`${error.stack}`.includes(secret), secret);
    }
    return true;
  };
  fake.failures.PUT = 500;
  await assert.rejects(fake.storage.store(file), check("unavailable"));
  fake.failures.PUT = 403;
  await assert.rejects(fake.storage.store(file), check("refused"));

  // Nothing listens on port 1.
  const gone = createStorage({ ...fake.settings, STORAGE_ENDPOINT: "http://127.0.0.1:1" });
  await assert.rejects(gone.store(file), check("unavailable"));
});

test("a file is read back unchanged, and a missing one is recognized", async () => {
  await fake.storage.store(file);
  assert.deepEqual(Buffer.from(await fake.storage.read(file.key)), Buffer.from(file.content));
  await assert.rejects(fake.storage.read("users/1/certificates/none"), { problem: "missing" });
});

test("missing or wrong settings are named, but never shown", () => {
  const names = Object.keys(fake.settings) as (keyof typeof fake.settings)[];
  for (const name of names) {
    for (const value of [undefined, " "]) {
      assert.throws(() => createStorage({ ...fake.settings, [name]: value }), {
        problem: "not-configured",
        message: `${name} is not set.`,
      });
    }
  }
  for (const endpoint of ["http://example.com", "example.com", "https://example.com/bucket"]) {
    assert.throws(
      () => createStorage({ ...fake.settings, STORAGE_ENDPOINT: endpoint }),
      (error: Error) => !error.message.includes("example.com"),
    );
  }
  createStorage({ ...fake.settings, STORAGE_ENDPOINT: "https://example.com/" });
});
