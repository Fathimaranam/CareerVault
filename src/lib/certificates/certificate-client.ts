import { certificateRoutes, ZIP_SIZE_HEADER } from "@/config/certificate-routes";
import { sendRequest, type RequestErrors } from "@/lib/api-client";
import { checkDetails } from "@/lib/certificates/details";
import { readPartialDate } from "@/lib/partial-date";

// Changes and downloads certificates from the browser. The server checks
// everything again.

/** Returns what went wrong, or null if the details are saved. */
export async function editCertificate(
  id: string,
  form: FormData,
): Promise<RequestErrors | null> {
  form.set("issueDate", readPartialDate(form, "issueDate"));
  const checked = checkDetails((field) => String(form.get(field) ?? ""));
  if ("problems" in checked) return { fields: checked.problems };
  const answer = await sendRequest(certificateRoutes.api(id), {
    method: "PATCH",
    body: form,
  });
  return answer.ok ? null : answer.errors;
}

export const deleteCertificate = (id: string) =>
  sendDeletion(certificateRoutes.api(id));

/** Returns what went wrong, or null if it is gone. */
export async function sendDeletion(address: string) {
  const answer = await sendRequest(address, { method: "DELETE" });
  // "Not found" can follow a deletion that worked but whose answer got lost.
  if (answer.ok || (answer.status === 404 && answer.body)) return null;
  return answer.errors.form ?? "Nothing was deleted. Please try again.";
}

/** Returns what went wrong, or null after giving the ZIP to the browser. */
export async function downloadZip(ids: string[]): Promise<string | null> {
  let zip: Blob;
  try {
    const response = await fetch(certificateRoutes.zip, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ids }),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      return (
        body?.message ??
        "Something went wrong on our side, so no ZIP was made. Please try again."
      );
    }
    zip = await response.blob();
    // Never save a file of which only a part has arrived.
    if (`${zip.size}` !== response.headers.get(ZIP_SIZE_HEADER)) throw null;
  } catch {
    return "The ZIP did not arrive completely, so nothing was saved. Check your connection and try again.";
  }
  saveFile(zip, "careervault-certificates.zip");
  return null;
}

function saveFile(content: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(content);
  link.download = name;
  link.click();
  // The browser needs the address a little longer to start saving.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
