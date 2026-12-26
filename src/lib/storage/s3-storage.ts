import { AwsV4Signer } from "aws4fetch";
import {
  StorageError,
  type FileContent,
  type FilePurpose,
  type FileStorage,
} from "@/lib/storage/file-storage";

// Private storage that speaks the S3 protocol, such as Backblaze B2. Every
// request is signed with the secret key. The key itself is never sent.

export type S3Settings = {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
};

/** Long enough to open a file, short enough to limit a leaked link. */
export const FILE_URL_SECONDS = 5 * 60;

/** For sending or receiving one whole file. */
const FILE_TIMEOUT_MS = 30_000;
/** For each request. Removing a file takes several. */
const REMOVE_TIMEOUT_MS = 10_000;
/** One round removes up to 1000 versions. A certificate normally has one. */
const MAX_REMOVE_ROUNDS = 10;

export function createS3Storage(settings: S3Settings): FileStorage {
  const { endpoint, bucket, region, accessKeyId, secretAccessKey } = settings;
  const addressOf = (key: string) =>
    new URL(`/${bucket}/${key.split("/").map(encodeURIComponent).join("/")}`, endpoint);
  const signing = { service: "s3", region, accessKeyId, secretAccessKey };

  /** Sends a signed request and returns the answer, whatever its status. */
  async function send(
    method: "GET" | "PUT" | "DELETE",
    url: URL,
    timeout: number,
    headers: Record<string, string> = {},
    body?: FileContent,
  ) {
    const signed = await new AwsV4Signer({
      ...signing,
      method,
      url: url.href,
      headers,
    }).sign();

    try {
      const response = await fetch(signed.url, {
        method,
        headers: signed.headers,
        body,
        redirect: "error",
        signal: AbortSignal.timeout(timeout),
      });
      const content = new Uint8Array(await response.arrayBuffer());
      return { method, status: response.status, content };
    } catch {
      // The original error can contain the address, so it is not passed on.
      throw new StorageError("unavailable", "File storage could not be reached.");
    }
  }

  /**
   * Everything the storage keeps under exactly this key: real versions first,
   * then the markers that hide them. Null if it does not keep versions.
   */
  async function listVersions(key: string) {
    const url = new URL(`/${bucket}`, endpoint);
    url.searchParams.set("versions", "");
    url.searchParams.set("prefix", key);
    const answer = await send("GET", url, REMOVE_TIMEOUT_MS);
    if (answer.status === 501) return null; // "Not implemented"
    expectSuccess(answer);
    return readVersions(new TextDecoder().decode(answer.content), key);
  }

  return {
    async store({ key, content, mimeType, sha256 }) {
      const headers = { "content-type": mimeType, "x-amz-content-sha256": sha256 };
      expectSuccess(
        await send("PUT", addressOf(key), FILE_TIMEOUT_MS, headers, content),
      );
    },

    async read(key) {
      const answer = await send("GET", addressOf(key), FILE_TIMEOUT_MS);
      if (answer.status === 404) {
        throw new StorageError("missing", "File storage does not have a file.");
      }
      expectSuccess(answer);
      return answer.content;
    },

    // Backblaze B2 keeps old versions. A simple delete only hides the file, so
    // each version is deleted by its ID. The last list proves that none is left.
    async remove(key) {
      for (let round = 0; round < MAX_REMOVE_ROUNDS; round++) {
        const versions = await listVersions(key);
        if (versions?.length === 0) return;

        for (const id of versions ?? [null]) {
          const url = addressOf(key);
          if (id !== null) url.searchParams.set("versionId", id);
          const answer = await send("DELETE", url, REMOVE_TIMEOUT_MS);
          // 404 means that something else has just deleted this version.
          if (answer.status !== 404) expectSuccess(answer);
        }
        if (!versions) return;
      }
      throw new StorageError(
        "unavailable",
        "File storage still has versions of a deleted file.",
      );
    },

    // Made here without asking the storage, which checks the signature later.
    async createFileUrl({ key, purpose, fileName, mimeType }) {
      const url = addressOf(key);
      url.searchParams.set("X-Amz-Expires", `${FILE_URL_SECONDS}`);
      url.searchParams.set("response-content-type", mimeType);
      url.searchParams.set(
        "response-content-disposition",
        dispositionHeader(purpose, fileName),
      );
      const signed = await new AwsV4Signer({
        ...signing,
        method: "GET",
        url: url.href,
        signQuery: true,
      }).sign();
      // Written exactly as it was signed. By itself, URL would write a space as
      // "+", which is not part of the S3 rules.
      const query = [...signed.url.searchParams].map(
        ([name, value]) => `${name}=${encodeStrictly(value)}`,
      );
      return `${url.origin}${url.pathname}?${query.join("&")}`;
    },
  };
}

function expectSuccess({ method, status }: { method: string; status: number }) {
  if (status >= 200 && status < 300) return;
  throw new StorageError(
    status >= 500 || status === 429 ? "unavailable" : "refused",
    `File storage answered ${method} with status ${status}.`,
  );
}

/**
 * Reads the IDs from the storage's XML answer. Keys from createStorageKey()
 * have no characters that XML writes differently.
 */
function readVersions(xml: string, key: string) {
  const unreadable = () =>
    new StorageError("unavailable", "File storage sent an unreadable list.");
  // Otherwise, an unexpected answer would look like "nothing is left".
  if (!xml.includes("<ListVersionsResult")) throw unreadable();

  const read = (entry: string, name: string) =>
    new RegExp(`<${name}>([^<]+)</${name}>`).exec(entry)?.[1];

  return ["Version", "DeleteMarker"].flatMap((kind) =>
    [...xml.matchAll(new RegExp(`<${kind}>.*?</${kind}>`, "gs"))]
      // The storage lists every key that starts like this one.
      .filter(([entry]) => read(entry, "Key") === key)
      .map(([entry]) => {
        const id = read(entry, "VersionId");
        if (!id) throw unreadable();
        return id;
      }),
  );
}

/** Tells the browser to save the file or to show it, and its name. */
function dispositionHeader(purpose: FilePurpose, fileName: string) {
  const action = purpose === "download" ? "attachment" : "inline";
  // Old programs read the first name, which allows only simple characters.
  const simple = fileName.replace(/[^\x20-\x7e]|["\\%]/g, "_");
  const full = encodeStrictly(fileName);
  return `${action}; filename="${simple}"; filename*=UTF-8''${full}`;
}

/** Like encodeURIComponent, but also for the characters !'()* that it keeps. */
function encodeStrictly(text: string) {
  return encodeURIComponent(text.toWellFormed()).replace(
    /[!'()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}
