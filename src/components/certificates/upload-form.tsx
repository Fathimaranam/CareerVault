"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Form, FormSection, type FormErrors } from "@/components/ui/form";
import { FileField } from "@/components/ui/text-field";
import { certificateFilePolicy } from "@/config/certificate-files";
import { acceptList, describePolicy } from "@/lib/certificates/file-check";
import {
  checkChosenFile,
  uploadCertificate,
  type SavedCertificate,
} from "@/lib/certificates/upload-client";
import { readPartialDate } from "@/lib/partial-date";
import { CertificateSaved } from "./certificate-saved";
import { DetailFields } from "./detail-fields";
import { DuplicateWarning } from "./duplicate-warning";

// The steps follow Diagram 2 of the Certificate Vault user flow. The inputs keep
// their own values, so an error never loses what the user typed.
export function UploadForm() {
  const [errors, setErrors] = useState<FormErrors>({});
  const [isPending, setIsPending] = useState(false);
  const [copies, setCopies] = useState<SavedCertificate[] | null>(null);
  const [saved, setSaved] = useState<SavedCertificate | null>(null);
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  // Next.js keeps a page in memory after someone leaves it. Without this, coming
  // back would show the last saved certificate instead of an empty form.
  useEffect(() => () => setSaved(null), []);

  async function upload(form: FormData, { keepCopy }: { keepCopy: boolean }) {
    if (isPending) return;
    form.set("issueDate", readPartialDate(form, "issueDate"));
    if (keepCopy) form.set("keepCopy", "true");

    setErrors({});
    setIsPending(true);
    const result = await uploadCertificate(form);
    setIsPending(false);

    setCopies(result.status === "duplicate" ? result.copies : null);
    if (result.status === "saved") {
      setSaved(result.certificate);
      // The browser may remember the vault without this certificate.
      router.refresh();
    }
    if (result.status === "failed") setErrors(result.errors);
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // The warning was about the file chosen before.
    setCopies(null);
    setErrors({
      fields: { ...errors.fields, file: file && checkChosenFile(file) },
    });
  }

  if (saved) {
    return (
      <CertificateSaved certificate={saved} onAddAnother={() => setSaved(null)} />
    );
  }

  const fields = errors.fields ?? {};
  return (
    <Form
      errors={errors}
      isPending={isPending}
      onSubmit={(form) => upload(form, { keepCopy: false })}
    >
      <FormSection title="The file" description="Kept private and unchanged.">
        <FileField
          ref={fileRef}
          label="Certificate file"
          name="file"
          hint={describePolicy(certificateFilePolicy)}
          accept={acceptList(certificateFilePolicy)}
          required
          onChange={handleFileChange}
          error={fields.file}
        />
      </FormSection>

      <DetailFields errors={fields} />

      <div className="border-t border-line pt-8 md:pl-66">
        {copies ? (
          <DuplicateWarning
            copies={copies}
            isPending={isPending}
            onKeepBoth={(form) => upload(form, { keepCopy: true })}
            onCancel={() => {
              setCopies(null);
              fileRef.current?.focus();
            }}
          />
        ) : (
          <Button type="submit" isLoading={isPending} loadingText="Uploading…">
            Save certificate
          </Button>
        )}
      </div>
    </Form>
  );
}
