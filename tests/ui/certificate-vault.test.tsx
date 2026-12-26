import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { CertificateList } from "@/components/certificates/certificate-list";
import { CertificatePreview } from "@/components/certificates/certificate-preview";
import { ZIP_SIZE_HEADER } from "@/config/certificate-routes";
import {
  deleteCertificate,
  downloadZip,
  editCertificate,
} from "@/lib/certificates/certificate-client";
import {
  createCollection,
  setMembership,
} from "@/lib/certificates/collection-client";
import {
  countCertificates,
  formatAcademicYear,
  formatFileSize,
  formatIssueDate,
} from "@/lib/certificates/format";

test("details are written as the user knew them", () => {
  const date = new Date("2024-06-01T00:00:00Z");
  assert.equal(formatIssueDate(date, "DAY"), "1 June 2024");
  assert.equal(formatIssueDate(date, "MONTH"), "June 2024");
  assert.equal(formatIssueDate(date, "YEAR"), "2024");
  assert.equal(formatIssueDate(null, null), null);
  assert.equal(formatAcademicYear(2099), "2099–00");
  assert.deepEqual([10, 2048, 4 * 1024 * 1024].map(formatFileSize), ["1 KB", "2 KB", "4.0 MB"]);
  assert.equal(countCertificates(1), "1 certificate");
  assert.equal(countCertificates(0), "0 certificates");
});

const empty = {
  id: "1",
  title: "Web <b>basics</b>",
  category: "COURSE" as const,
  issuer: null,
  issueDate: null,
  issueDatePrecision: null,
  academicYear: null,
  semester: null,
  sizeBytes: 10,
};

test("a row shows the known details and nothing about the others", () => {
  const html = renderToStaticMarkup(<CertificateList certificates={[empty]} />);
  assert.match(html, /href="\/career-vault\/certificates\/1"/);
  assert.match(html, />Course</);
  assert.ok(!html.includes("<b>"));
  assert.doesNotMatch(html, /null|Issued|Semester|·/);

  const full = renderToStaticMarkup(
    <CertificateList
      certificates={[
        {
          ...empty,
          issuer: "Example University",
          issueDate: new Date("2024-06-01"),
          issueDatePrecision: "MONTH",
          academicYear: 2024,
          semester: 3,
        },
      ]}
    />,
  );
  assert.match(full, /Example University · Issued June 2024/);
  assert.match(full, /2024–25 · Semester 3/);
});

test("a preview has a name and asks our own address", () => {
  const show = (mimeType: string) =>
    renderToStaticMarkup(<CertificatePreview id="1" title="Web" mimeType={mimeType} />);
  assert.match(show("application/pdf"), /<iframe src="\/api\/certificates\/1\/preview" title="Preview of “Web”"/);
  assert.match(show("image/png"), /<img src="\/api\/certificates\/1\/preview" alt="Preview of “Web”"/);
});

test("collection changes explain what went wrong", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response());
  const answer = (body: object, status: number) =>
    fetch.mock.mockImplementation(async () => Response.json(body, { status }));

  assert.deepEqual(await createCollection("  "), { fields: { name: "Enter a name." } });
  assert.equal(fetch.mock.callCount(), 0);

  answer({ error: "invalid", problems: { name: "Taken" } }, 409);
  assert.deepEqual(await createCollection("Mine"), { fields: { name: "Taken" } });

  answer({ isMember: true }, 200);
  assert.equal(await setMembership("1", "2", true), null);
  assert.deepEqual(fetch.mock.calls.at(-1)?.arguments, ["/api/collections/1/certificates/2", { method: "PUT" }]);

  fetch.mock.mockImplementation(async () => {
    throw new TypeError("Failed to fetch");
  });
  assert.match((await setMembership("1", "2", false))?.form ?? "", /could not reach/);
});

test("every row can be selected for a ZIP by its title", () => {
  const html = renderToStaticMarkup(
    <CertificateList certificates={[empty, { ...empty, id: "2", title: "Two" }]} />,
  );
  assert.equal(html.match(/type="checkbox"/g)?.length, 3); // With "Select all".
  assert.match(html, /aria-label="Select “Two”"/);
  assert.match(html, /Download all as ZIP/);
});

test("edited details are checked before they are sent", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ saved: true }));
  const form = new FormData();
  form.set("category", "COURSE");
  assert.deepEqual(Object.keys((await editCertificate("1", form))?.fields ?? {}), ["title"]);
  assert.equal(fetch.mock.callCount(), 0);

  form.set("title", "Web");
  form.set("issueDate-year", "2024");
  form.set("issueDate-month", "6");
  assert.equal(await editCertificate("1", form), null);
  const [address, init] = fetch.mock.calls[0].arguments as unknown as [string, RequestInit];
  assert.deepEqual([address, init.method], ["/api/certificates/1", "PATCH"]);
  assert.equal((init.body as FormData).get("issueDate"), "2024-06");
});

test("a deletion counts as done only if the certificate is gone", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response());
  const result = (answer: () => Response) => {
    fetch.mock.mockImplementation(async () => answer());
    return deleteCertificate("1");
  };
  assert.equal(await result(() => Response.json({ deleted: true })), null);
  // The first answer got lost, and the second try finds nothing.
  assert.equal(await result(() => Response.json({ error: "not-found" }, { status: 404 })), null);
  // This 404 did not come from our own code.
  assert.ok(await result(() => new Response("<html>", { status: 404 })));
  assert.equal(await result(() => Response.json({ message: "Later" }, { status: 503 })), "Later");
});

test("a ZIP that is refused or arrives in part is never saved", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response());
  const save = t.mock.method(URL, "createObjectURL", () => "blob:x");
  const result = (answer: () => Response) => {
    fetch.mock.mockImplementation(async () => answer());
    return downloadZip(["1"]);
  };
  assert.equal(await result(() => Response.json({ message: "Missing" }, { status: 502 })), "Missing");
  assert.match((await result(() => new Response("<html>", { status: 504 })))!, /no ZIP was made/);
  const part = () => new Response("part", { headers: { [ZIP_SIZE_HEADER]: "9" } });
  for (const answer of [part, () => new Response("size unknown")]) {
    assert.match((await result(answer))!, /did not arrive completely/);
  }
  assert.match((await result(() => { throw new TypeError("Failed to fetch"); }))!, /nothing was saved/);
  assert.equal(save.mock.callCount(), 0);
});
