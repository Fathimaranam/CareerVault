import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { academicYearOptions, categoryOptions } from "@/config/certificate-options";
import { CertificateCategory } from "@/generated/prisma/enums";
import { checkDetails } from "@/lib/certificates/details";
import { uploadCertificate } from "@/lib/certificates/upload-client";
import { readPartialDate, writePartialDate } from "@/lib/partial-date";

// Checks what the browser code says for each answer. Nothing is really sent.

function answerWith(t: TestContext, answer: () => Response) {
  return t.mock.method(globalThis, "fetch", async () => answer());
}

function form(file = new File(["%PDF-"], "scan.pdf")) {
  const data = new FormData();
  data.set("file", file);
  data.set("title", "Web basics");
  data.set("category", "COURSE");
  return data;
}

test("a wrong format or size is explained without sending the file", async (t) => {
  const fetch = answerWith(t, () => new Response());
  const large = new File([new Uint8Array(4 * 1024 * 1024 + 1)], "scan.pdf");
  for (const [file, message] of [
    [new File(["x"], "photo.heic"), "This file format is not supported. Choose a PDF, JPG, JPEG or PNG file."],
    [large, "This file is too large. The limit is 4 MB."],
  ] as const) {
    assert.deepEqual(await uploadCertificate(form(file)), {
      status: "failed",
      errors: { fields: { file: message } },
    });
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("missing details are found before anything is sent", async (t) => {
  const fetch = answerWith(t, () => new Response());
  const result = await uploadCertificate(new FormData());
  assert.equal(result.status, "failed");
  assert.deepEqual(Object.keys(result.errors.fields!).sort(), ["category", "file", "title"]);
  assert.equal(fetch.mock.callCount(), 0);
});

test("every offered choice is accepted by the server's check", () => {
  assert.deepEqual(categoryOptions.map((option) => option.value), Object.keys(CertificateCategory));
  const years = academicYearOptions(2026);
  assert.deepEqual(years[0], { value: "2026", label: "2026–27" });
  assert.equal(academicYearOptions(2099)[0].label, "2099–00");
  for (const category of categoryOptions) {
    for (const year of years) {
      const values = { title: "x", category: category.value, academicYear: year.value };
      const result = checkDetails((field) => ({ ...values })[field as "title"] ?? "");
      assert.ok("details" in result);
    }
  }
});

test("the three parts of a date are joined, and gaps are refused", () => {
  const read = (day: string, month: string, year: string) => {
    const data = new FormData();
    for (const [part, value] of Object.entries({ day, month, year })) data.set(`d-${part}`, value);
    return readPartialDate(data, "d");
  };
  assert.equal(read("", "", ""), "");
  assert.equal(read("", "", " 2024 "), "2024");
  assert.equal(read("", "6", "2024"), "2024-06");
  assert.equal(read("5", "6", "2024"), "2024-06-05");

  for (const parts of [["5", "", "2024"], ["5", "6", ""], ["", "6", ""], ["5", "", ""], ["31", "4", "2024"]]) {
    const date = read(parts[0], parts[1], parts[2]);
    const values = { title: "x", category: "COURSE", issueDate: date };
    const result = checkDetails((field) => ({ ...values })[field as "title"] ?? "");
    assert.ok("problems" in result, parts.join());
    assert.deepEqual(Object.keys(result.problems), ["issueDate"]);
  }
});

test("a saved file and a duplicate are told apart", async (t) => {
  const certificate = { id: "1", title: "Web basics" };
  const fetch = answerWith(t, () => Response.json({ certificate }, { status: 201 }));
  assert.deepEqual(await uploadCertificate(form()), { status: "saved", certificate });

  fetch.mock.mockImplementation(async () =>
    Response.json({ error: "duplicate", copies: [certificate] }, { status: 409 }),
  );
  assert.deepEqual(await uploadCertificate(form()), {
    status: "duplicate",
    copies: [certificate],
  });
});

test("every failure gets a clear message", async (t) => {
  const fetch = answerWith(t, () => new Response());
  const errorsFor = async (answer: () => Response) => {
    fetch.mock.mockImplementation(async () => answer());
    const result = await uploadCertificate(form());
    assert.equal(result.status, "failed");
    return result.errors;
  };

  const problems = { file: "A problem", title: "Enter a title." };
  assert.deepEqual(
    await errorsFor(() => Response.json({ error: "invalid", problems }, { status: 400 })),
    { fields: problems },
  );
  assert.deepEqual(
    await errorsFor(() => Response.json({ error: "logged-out", message: "Log in to continue." }, { status: 401 })),
    { form: "Log in to continue." },
  );
  // The hosting service answers by itself, without JSON.
  assert.match((await errorsFor(() => new Response("Too big", { status: 413 }))).form!, /too large/);
  assert.match((await errorsFor(() => new Response("<html>", { status: 502 }))).form!, /went wrong/);
  assert.match(
    (await errorsFor(() => {
      throw new TypeError("Failed to fetch");
    })).form!,
    /could not reach/,
  );
});

test("a saved date and year survive editing", () => {
  const date = new Date("2024-06-05");
  assert.equal(writePartialDate(date, "DAY"), "2024-06-05");
  assert.equal(writePartialDate(date, "MONTH"), "2024-06");
  assert.equal(writePartialDate(date, "YEAR"), "2024");
  assert.equal(writePartialDate(null, null), "");

  // A year outside the usual choices stays in its place, only once.
  const usual = academicYearOptions(2026).length;
  assert.equal(academicYearOptions(2026, 1990).at(-1)?.value, "1990");
  assert.equal(academicYearOptions(2026, 2027)[0].value, "2027");
  assert.equal(academicYearOptions(2026, 2024).length, usual);
});
