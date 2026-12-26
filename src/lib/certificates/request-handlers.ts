import { ZIP_SIZE_HEADER } from "@/config/certificate-routes";
import type { CertificateFiles } from "@/lib/certificates/certificate-files";
import { checkDetails } from "@/lib/certificates/details";
import {
  checkFile,
  tooLarge,
  type FilePolicy,
} from "@/lib/certificates/file-check";
import {
  createAnswers,
  invalid,
  json,
  PRIVATE_HEADERS,
  problem,
} from "@/lib/request-answers";
import type { Vault } from "@/lib/certificates/vault";
import type { FileContent, FilePurpose } from "@/lib/storage/file-storage";

// Answers the web requests for certificate files. Every request is checked in
// the same order: who is asking, then what they sent, then the work itself.

type Setup = {
  getUser: () => Promise<{ id: string } | null>;
  files: CertificateFiles;
  vault: Vault;
  policy: FilePolicy;
  origin: string;
};

/** Enough for typed details, a list of IDs, or the format around a file. */
const FORM_EXTRA_BYTES = 64 * 1024;

export function createCertificateHandlers(setup: Setup) {
  const { getUser, files, vault, policy, origin } = setup;

  const { read, change } = createAnswers({
    getUser,
    origin,
    logName: "certificates",
  });

  const notFound = () =>
    problem(404, "not-found", "This certificate does not exist.");

  /** Leads to a temporary address of the original file. */
  const open = (id: string, purpose: FilePurpose) =>
    read(async (userId) => {
      const url = await files.createFileUrl(userId, id, purpose);
      if (!url) {
        return notFound();
      }
      return new Response(null, {
        status: 302,
        headers: { ...PRIVATE_HEADERS, location: url },
      });
    });

  return {
    upload: (request: Request) =>
      change(request, async (userId) => {
        // Checked before reading, so that a huge file never fills the memory.
        const size = Number(request.headers.get("content-length"));
        if (!size) return problem(411, "no-size", "The upload has no size.");
        if (size > policy.maxBytes + FORM_EXTRA_BYTES) {
          return invalid({ file: tooLarge(policy) }, 413);
        }

        const form = await request.formData().catch(() => null);
        if (!form) return problem(400, "not-a-form", "Send the file as a form.");

        const file = await readFile(form);
        const fileCheck = file
          ? checkFile(file, policy)
          : { problem: "Choose a file." };
        const checked = readDetails(form);

        // All problems at once, so that the user can fix them together.
        if (!file || "problem" in fileCheck || "problems" in checked) {
          return invalid({
            ...("problems" in checked && checked.problems),
            ...("problem" in fileCheck && { file: fileCheck.problem }),
          });
        }

        const result = await files.upload(userId, {
          details: checked.details,
          file: { ...file, mimeType: fileCheck.mimeType },
          keepCopy: form.get("keepCopy") === "true",
        });
        if (result.copies) {
          return problem(409, "duplicate", "You already have this exact file.", {
            copies: result.copies,
          });
        }
        return json(201, { certificate: result.certificate });
      }),

    download: (id: string) => open(id, "download"),
    preview: (id: string) => open(id, "preview"),

    edit: (request: Request, id: string) =>
      change(request, async (userId) => {
        const form = isSmall(request)
          ? await request.formData().catch(() => null)
          : null;
        if (!form) return problem(400, "not-a-form", "Send the details as a form.");
        const checked = readDetails(form);
        if ("problems" in checked) return invalid(checked.problems);
        return (await vault.updateDetails(userId, id, checked.details))
          ? json(200, { saved: true })
          : notFound();
      }),

    remove: (request: Request, id: string) =>
      change(request, async (userId) =>
        (await files.remove(userId, id))
          ? json(200, { deleted: true })
          : notFound(),
      ),

    zip: (request: Request) =>
      change(request, async (userId) => {
        const body = isSmall(request)
          ? await request.json().catch(() => null)
          : null;
        const ids: unknown = body?.ids;
        const isList =
          Array.isArray(ids) &&
          ids.length > 0 &&
          ids.every((id) => typeof id === "string");
        if (!isList) {
          return problem(400, "no-selection", "Select at least one certificate.");
        }

        const zip = await files.createZip(userId, ids);
        if (zip === "not-found") {
          return problem(
            404,
            "not-found",
            "A selected certificate does not exist any more, so no ZIP was made. Reload the page and select again.",
          );
        }
        if ("tooLarge" in zip) return problem(413, "too-large", zip.tooLarge!);
        if ("unusable" in zip) {
          return problem(
            502,
            "file-unusable",
            `The file of “${zip.unusable}” is missing or damaged, so no ZIP was made. Try again, or leave it out.`,
          );
        }
        return new Response(streamOf(zip.parts), {
          headers: {
            ...PRIVATE_HEADERS,
            "content-type": "application/zip",
            [ZIP_SIZE_HEADER]: `${zip.parts.reduce((sum, part) => sum + part.length, 0)}`,
            "content-disposition": 'attachment; filename="careervault-certificates.zip"',
          },
        });
      }),
  };
}

async function readFile(form: FormData) {
  const file = form.get("file");
  // An empty file field arrives as a file without a name.
  if (!(file instanceof File) || !file.name) return null;
  return { name: file.name, content: new Uint8Array(await file.arrayBuffer()) };
}

function readDetails(form: FormData) {
  return checkDetails((field) => {
    const value = form.get(field);
    return typeof value === "string" ? value : "";
  });
}

function isSmall(request: Request) {
  const size = Number(request.headers.get("content-length"));
  return size > 0 && size <= FORM_EXTRA_BYTES;
}

/** Sends the parts one after the other, without joining them in memory. */
function streamOf(parts: FileContent[]) {
  let next = 0;
  return new ReadableStream<FileContent>({
    pull(controller) {
      if (next < parts.length) controller.enqueue(parts[next++]);
      else controller.close();
    },
  });
}
