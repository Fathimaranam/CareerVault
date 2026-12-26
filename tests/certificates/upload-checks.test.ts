import assert from "node:assert/strict";
import { test } from "node:test";
import { checkDetails, type DetailField } from "@/lib/certificates/details";
import { certificateFilePolicy } from "@/config/certificate-files";
import {
  acceptList,
  checkFile,
  checkNameAndSize,
  describePolicy,
} from "@/lib/certificates/file-check";

const policy = certificateFilePolicy;
const LIMIT = 4 * 1024 * 1024;
const UNSUPPORTED =
  "This file format is not supported. Choose a PDF, JPG, JPEG or PNG file.";
const NOT_REAL =
  "This does not look like a real PDF, JPG, JPEG or PNG file. It may be damaged or renamed.";

const START = {
  pdf: Buffer.from("%PDF-1.7"),
  jpeg: Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
  png: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
};
const check = (name: string, content: Uint8Array) =>
  checkFile({ name, content }, policy);

test("the approved policy is PDF, JPG, JPEG and PNG up to 4 MB", () => {
  assert.equal(describePolicy(policy), "PDF, JPG, JPEG or PNG, up to 4 MB.");
  assert.equal(acceptList(policy), ".pdf,.jpg,.jpeg,.png");
});

test("accepted files get the type of their contents", () => {
  assert.deepEqual(check("a.pdf", START.pdf), { mimeType: "application/pdf" });
  assert.deepEqual(check("photo.jpg", START.jpeg), { mimeType: "image/jpeg" });
  assert.deepEqual(check("My photo.JPEG", START.jpeg), { mimeType: "image/jpeg" });
  assert.deepEqual(check("a.b.png", START.png), { mimeType: "image/png" });
  assert.deepEqual(check("really-a-png.jpg", START.png), { mimeType: "image/png" });
});

test("unsupported and pretended formats are refused with the reason", () => {
  for (const name of ["program.exe", "page.html", "scan.pdf.exe", "photo.heic", "cv.docx", "pdf", "a.pdf "]) {
    assert.deepEqual(check(name, START.pdf), { problem: UNSUPPORTED }, name);
  }
  assert.deepEqual(
    check("page.pdf", Buffer.from("<script>alert(1)</script>")),
    { problem: NOT_REAL },
  );
  assert.deepEqual(check("short.png", START.png.subarray(0, 4)), { problem: NOT_REAL });
});

test("the size limit is exactly 4 MB, and empty files are refused", () => {
  const sized = (bytes: number) => Buffer.concat([START.pdf], bytes);
  assert.ok("mimeType" in check("a.pdf", sized(LIMIT)));
  assert.deepEqual(check("a.pdf", sized(LIMIT + 1)), {
    problem: "This file is too large. The limit is 4 MB.",
  });
  assert.deepEqual(check("a.pdf", sized(0)), {
    problem: "This file is empty. Choose another file.",
  });
  // The quick check in the browser gives the same answers.
  assert.equal(checkNameAndSize({ name: "a.pdf", size: LIMIT }, policy), undefined);
  assert.match(checkNameAndSize({ name: "a.pdf", size: LIMIT + 1 }, policy)!, /too large/);
});

const details = (values: Partial<Record<DetailField, string>>) =>
  checkDetails((field) => values[field] ?? "");
const required = { title: "Web basics", category: "COURSE" };

test("only a title and a category are required", () => {
  assert.deepEqual(details({ title: "  Web\u0000basics ", category: "COURSE" }), {
    details: {
      title: "Web basics",
      category: "COURSE",
      issuer: null,
      issueDate: null,
      issueDatePrecision: null,
      academicYear: null,
      semester: null,
    },
  });
  const empty = details({ title: "   " });
  assert.ok("problems" in empty);
  assert.deepEqual(Object.keys(empty.problems), ["title", "category"]);
});

test("issue dates can be a day, a month or a year", () => {
  for (const [typed, day, precision] of [
    ["2024", "2024-01-01", "YEAR"],
    ["2024-06", "2024-06-01", "MONTH"],
    ["2024-02-29", "2024-02-29", "DAY"],
  ]) {
    const result = details({ ...required, issueDate: typed });
    assert.ok("details" in result, typed);
    assert.equal(result.details.issueDate?.toISOString().slice(0, 10), day);
    assert.equal(result.details.issueDatePrecision, precision);
  }
});

test("impossible details are refused", () => {
  const wrong: [DetailField, string[]][] = [
    ["category", ["course", "Party", "toString"]],
    ["issueDate", ["2023-02-29", "2024-13", "2024-00", "24", "2024-6", "soon"]],
    ["academicYear", ["24", "2201", "2024-25", "1e3"]],
    ["semester", ["0", "9", "1.5", "-1", "one"]],
  ];
  for (const [field, values] of wrong) {
    for (const value of values) {
      const result = details({ ...required, [field]: value });
      assert.ok("problems" in result, `${field} ${value}`);
      assert.deepEqual(Object.keys(result.problems), [field]);
    }
  }
});
