import assert from "node:assert/strict";
import { test } from "node:test";
import { checkZipSelection } from "@/lib/certificates/zip-limits";
import { createZip, uniqueNames } from "@/lib/zip";
import { readZip } from "../helpers/read-zip";

const MB = 1024 * 1024;

test("a ZIP holds every file unchanged, in any language", () => {
  const bytes = Uint8Array.from({ length: 70_000 }, (_, i) => (i * 7) % 256);
  const date = new Date("2026-06-15T10:20:30Z");
  const entries = [
    { name: "scan.pdf", content: new TextEncoder().encode("%PDF"), date },
    { name: "റിസൽട്ട് é.png", content: bytes, date },
    { name: "empty.jpg", content: new Uint8Array(), date: new Date(0) },
  ];
  const files = readZip(Buffer.concat(createZip(entries)));
  assert.deepEqual(files.map((file) => file.name), entries.map((entry) => entry.name));
  files.forEach((file, i) => assert.ok(file.content.equals(entries[i].content)));
});

test("files with the same name get different names in the ZIP", () => {
  assert.deepEqual(
    uniqueNames(["scan.pdf", "scan.pdf", "SCAN.PDF", "scan (2).pdf", "scan.png", "scan"]),
    ["scan.pdf", "scan (2).pdf", "SCAN (3).PDF", "scan (2) (2).pdf", "scan.png", "scan"],
  );
  // The same letter, written in two ways.
  assert.equal(new Set(uniqueNames(["\u00e9.pdf", "e\u0301.pdf"]).map((n) => n.normalize())).size, 2);
  const many = uniqueNames(Array.from({ length: 100 }, () => "a.pdf"));
  assert.equal(new Set(many).size, 100);
});

test("a name in the ZIP cannot leave the folder or break a computer", () => {
  assert.deepEqual(
    uniqueNames(["../../evil.pdf", "C:\\x\\y.pdf", "a\u0000b\n.pdf", "CON.pdf", "console.pdf", ".pdf"]),
    [".._.._evil.pdf", "C__x_y.pdf", "a_b_.pdf", "_CON.pdf", "console.pdf", ".pdf"],
  );
  const [long] = uniqueNames([`${"x".repeat(500)}.pdf`]);
  assert.equal(long, `${"x".repeat(120)}.pdf`);
});

test("the ZIP limits are 100 files and 100 MB", () => {
  const sizes = (count: number, size: number) => Array.from({ length: count }, () => size);
  assert.equal(checkZipSelection(sizes(100, MB)), undefined);
  assert.match(checkZipSelection(sizes(101, 1))!, /at most 100 certificates with 100 MB/);
  assert.equal(checkZipSelection(sizes(25, 4 * MB)), undefined);
  assert.ok(checkZipSelection([...sizes(25, 4 * MB), 1]));
});
