import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Form, FormSection } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { PartialDateField } from "@/components/ui/partial-date-field";
import { PasswordField } from "@/components/ui/password-field";
import { SelectField } from "@/components/ui/select-field";
import { EmailField, FileField, TextField } from "@/components/ui/text-field";
import { certificateFilePolicy } from "@/config/certificate-files";
import {
  acceptList,
  describePolicy,
  tooLarge,
} from "@/lib/certificates/file-check";

// These tests look at the HTML the components produce, mainly at the parts that
// screen readers and password managers depend on.

test("a field connects its label, hint and error to the input", () => {
  const html = renderToStaticMarkup(
    <TextField label="Name" name="name" hint="A hint" error="A problem" />,
  );
  const id = html.match(/<label for="([^"]+)"/)?.[1];
  assert.ok(id && html.includes(` id="${id}"`));

  const described = html.match(/aria-describedby="([^"]+)"/)?.[1].split(" ");
  assert.equal(described?.length, 2);
  assert.match(html, new RegExp(`id="${described?.[0]}"[^>]*>A hint<`));
  assert.match(html, new RegExp(`id="${described?.[1]}"[^>]*>A problem<`));
  assert.match(html, /aria-invalid="true"/);
});

test("a field without a hint or an error says nothing about them", () => {
  const html = renderToStaticMarkup(<EmailField label="Email" name="email" />);
  assert.doesNotMatch(html, /aria-invalid|aria-describedby/);
  assert.match(html, /type="email"/);
});

test("a file field shows what is accepted and what went wrong", () => {
  const html = renderToStaticMarkup(
    <FileField
      label="Certificate file"
      name="file"
      accept={acceptList(certificateFilePolicy)}
      hint={describePolicy(certificateFilePolicy)}
      error={tooLarge(certificateFilePolicy)}
    />,
  );
  assert.match(html, /type="file"/);
  assert.match(html, /accept="\.pdf,\.jpg,\.jpeg,\.png"/);
  assert.match(html, />PDF, JPG, JPEG or PNG, up to 4 MB\.</);
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, />This file is too large\. The limit is 4 MB\.</);
});

test("a password starts hidden and its button does not submit the form", () => {
  const html = renderToStaticMarkup(
    <PasswordField label="Password" name="password" autoComplete="new-password" />,
  );
  assert.match(html, /<input[^>]*type="password"/);
  assert.match(html, /autoComplete="new-password"/i);
  assert.match(html, /<button type="button" aria-label="Show password"/);
});

test("a loading button says so and keeps its place in the tab order", () => {
  const html = renderToStaticMarkup(
    <Button isLoading loadingText="Saving…">
      Save
    </Button>,
  );
  assert.match(html, /aria-disabled="true"/);
  assert.doesNotMatch(html, / disabled/);
  assert.match(html, /role="status"[^>]*>Saving…</);
  assert.doesNotMatch(html, />Save</);
});

test("a form never puts its values in the address", () => {
  const html = renderToStaticMarkup(
    <Form errors={{ form: "A problem" }} isPending={false} onSubmit={() => {}}>
      <FormSection title="Contact">fields</FormSection>
    </Form>,
  );
  assert.match(html, /<form [^>]*method="post"/);
  assert.match(html, /role="alert".*A problem/);
  const titleId = html.match(/role="group" aria-labelledby="([^"]+)"/)?.[1];
  assert.match(html, new RegExp(`<h2 id="${titleId}"[^>]*>Contact<`));
});

test("only errors interrupt a screen reader", () => {
  assert.match(renderToStaticMarkup(<Notice tone="error">x</Notice>), /role="alert"/);
  assert.match(renderToStaticMarkup(<Notice tone="success">x</Notice>), /role="status"/);
  assert.doesNotMatch(renderToStaticMarkup(<Notice tone="info">x</Notice>), /role=/);
});

test("a dropdown and a date connect their labels and errors", () => {
  const html = renderToStaticMarkup(
    <>
      <SelectField
        label="Category"
        name="category"
        emptyLabel="Choose"
        options={[{ value: "COURSE", label: "Course" }]}
        error="A problem"
      />
      <PartialDateField label="Issue date" name="issueDate" error="Wrong date" />
    </>,
  );
  // The settings of the input or dropdown with this name, in any order.
  const setting = (name: string, key: string) => {
    const tag = html.match(new RegExp(`<(?:input|select)[^>]* name="${name}"[^>]*>`))?.[0];
    return tag?.match(new RegExp(` ${key}="([^"]+)"`))?.[1];
  };
  for (const [name, label, error] of [
    ["category", "Category", "A problem"],
    ["issueDate-day", "Day", "Wrong date"],
    ["issueDate-month", "Month", "Wrong date"],
    ["issueDate-year", "Year", "Wrong date"],
  ]) {
    assert.match(html, new RegExp(`<label for="${setting(name, "id")}"[^>]*>${label}<`));
    const described = setting(name, "aria-describedby");
    assert.match(html, new RegExp(`id="${described}"[^>]*>${error}<`));
    assert.equal(setting(name, "aria-invalid"), "true");
  }
  assert.match(html, /<option value=""[^>]*>Choose</);
  assert.match(html, /<legend[^>]*>Issue date</);
});

test("a saved date fills its three parts", () => {
  const show = (defaultValue: string) =>
    renderToStaticMarkup(<PartialDateField label="Date" name="d" defaultValue={defaultValue} />);
  const full = show("2024-06-05");
  assert.match(full, /name="d-day"[^>]*value="5"|value="5"[^>]*name="d-day"/);
  assert.match(full, /<option value="6" selected="">June</);
  assert.match(full, /name="d-year"[^>]*value="2024"|value="2024"[^>]*name="d-year"/);
  assert.doesNotMatch(show("2024"), /selected/);
});

test("a confirmation names its text and offers the way back first", () => {
  const html = renderToStaticMarkup(
    <ConfirmDialog title="Delete?" confirmLabel="Delete" loadingText="…" onConfirm={async () => null} onClose={() => {}}>
      <p>Gone for good.</p>
    </ConfirmDialog>,
  );
  const [, title, text] = html.match(/aria-labelledby="([^"]+)" aria-describedby="([^"]+)"/)!;
  assert.ok(html.includes(`<h2 id="${title}"`) && html.includes(`id="${text}"`));
  assert.ok(html.indexOf("Cancel") < html.lastIndexOf("Delete"));
});
