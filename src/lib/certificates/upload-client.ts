import { certificateFilePolicy } from "@/config/certificate-files";
import { sendRequest, type RequestErrors } from "@/lib/api-client";
import { checkDetails } from "@/lib/certificates/details";
import { checkNameAndSize } from "@/lib/certificates/file-check";

// Sends a certificate from the browser and explains the result. The checks here
// only save waiting time. The server checks everything again.

export type SavedCertificate = { id: string; title: string };

export type UploadResult =
  | { status: "saved"; certificate: SavedCertificate }
  /** Warn the user. To continue, send the form again with keepCopy "true". */
  | { status: "duplicate"; copies: SavedCertificate[] }
  | { status: "failed"; errors: RequestErrors };

/** Says at once if a chosen file cannot be accepted. */
export function checkChosenFile(file: File) {
  return checkNameAndSize(file, certificateFilePolicy);
}

export async function uploadCertificate(form: FormData): Promise<UploadResult> {
  const file = form.get("file");
  const problem =
    file instanceof File && file.name ? checkChosenFile(file) : "Choose a file.";
  const checked = checkDetails((field) => String(form.get(field) ?? ""));
  if (problem || "problems" in checked) {
    return failed({
      fields: {
        ...("problems" in checked && checked.problems),
        ...(problem && { file: problem }),
      },
    });
  }

  const answer = await sendRequest<{ certificate: SavedCertificate }>(
    "/api/certificates",
    { method: "POST", body: form },
  );
  if (answer.ok) return { status: "saved", ...answer.body };
  if (answer.body?.error === "duplicate") {
    return {
      status: "duplicate",
      copies: answer.body.copies as SavedCertificate[],
    };
  }
  // The hosting service refuses very large requests itself.
  if (answer.status === 413 && !answer.body) {
    return failed({ form: "This upload is too large. Choose a smaller file." });
  }
  return failed(answer.errors);
}

function failed(errors: RequestErrors) {
  return { status: "failed" as const, errors };
}
