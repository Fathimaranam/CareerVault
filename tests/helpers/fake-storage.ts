import { createHash, createHmac, randomUUID } from "node:crypto";
import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { createStorage } from "@/lib/storage";

// A tiny private storage on this computer. It checks signatures as the S3 rules
// describe, with its own code, so tests need no real storage and send no files.
//
// Like Backblaze B2, it keeps old versions: a simple delete only adds a marker
// that hides the file. Deleting a version by its ID removes it for good.

const REGION = "auto";
const BUCKET = "test-bucket";
const ACCESS_KEY = "test-access-key";
export const SECRET_KEY = "test-secret-key";

/** Small, so that tests need several pages. Real storage lists 1000 entries. */
const PAGE_SIZE = 2;

/** Without content, it is a marker that hides the older versions. */
type Version = { key: string; id: string; content?: Buffer; mimeType?: string };
type RequestKind = "GET" | "PUT" | "DELETE" | "LIST";

export async function startFakeStorage() {
  /** Everything that takes up space in the bucket, newest first. */
  const versions: Version[] = [];
  const add = (version: Omit<Version, "id">) =>
    versions.unshift({ ...version, id: `4_z${randomUUID()}` });
  /** The kind of every request that arrived, in order. */
  const requests: RequestKind[] = [];
  /** Set to make the next requests of one kind fail with a status. */
  const failures: Partial<Record<RequestKind, number>> = {};

  const server = createServer(async (request, response) => {
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk);
    const content = Buffer.concat(chunks);
    const url = new URL(request.url!, "http://storage");
    const isList = url.searchParams.has("versions");
    const method = isList ? "LIST" : (request.method as RequestKind);
    const end = (status: number, body?: Buffer) => response.writeHead(status).end(body);

    requests.push(method);
    const failure = failures[method];
    if (failure) return end(failure);
    if (!isSigned(request, url)) return end(403);

    const key = url.pathname.slice(`/${BUCKET}/`.length);
    if (method === "PUT") {
      const hash = createHash("sha256").update(content).digest("hex");
      if (request.headers["x-amz-content-sha256"] !== hash) return end(400);
      if (!request.headers["content-length"]) return end(411);
      add({ key, content, mimeType: request.headers["content-type"] });
      return end(200);
    }
    if (method === "DELETE") {
      const id = url.searchParams.get("versionId");
      if (!id) {
        add({ key });
        return end(204);
      }
      const index = versions.findIndex((v) => v.key === key && v.id === id);
      if (index < 0) return end(404);
      versions.splice(index, 1);
      return end(204);
    }
    if (isList) {
      const prefix = url.searchParams.get("prefix") ?? "";
      const page = versions
        .filter((version) => version.key.startsWith(prefix))
        .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
        .slice(0, PAGE_SIZE)
        .map(({ key, id, content }) => {
          const kind = content ? "Version" : "DeleteMarker";
          return `<${kind}><Key>${key}</Key><VersionId>${id}</VersionId></${kind}>`;
        });
      return end(200, Buffer.from(`<ListVersionsResult>${page.join("\n")}</ListVersionsResult>`));
    }
    const file = versions.find((version) => version.key === key);
    if (!file?.content) return end(404);
    for (const name of ["content-type", "content-disposition"]) {
      response.setHeader(name, url.searchParams.get(`response-${name}`) ?? "");
    }
    end(200, file.content);
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));

  const endpoint = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const settings = {
    STORAGE_ENDPOINT: endpoint,
    STORAGE_REGION: REGION,
    STORAGE_BUCKET: BUCKET,
    STORAGE_ACCESS_KEY_ID: ACCESS_KEY,
    STORAGE_SECRET_ACCESS_KEY: SECRET_KEY,
  };
  return {
    versions,
    add,
    requests,
    failures,
    settings,
    address: `${endpoint}/${BUCKET}/`,
    storage: createStorage(settings),
    stop: () => new Promise((done) => {
      server.close(done);
      server.closeAllConnections();
    }),
  };
}

const hmac = (key: string | Buffer, text: string) =>
  createHmac("sha256", key).update(text).digest();

/** AWS Signature Version 4, in a header or in the address. */
function isSigned(request: IncomingMessage, url: URL) {
  const query = url.search.slice(1).split("&").filter(Boolean);
  const inUrl = url.searchParams.has("X-Amz-Signature");
  const header = request.headers.authorization ?? "";
  const part = (name: string) =>
    inUrl
      ? url.searchParams.get(`X-Amz-${name}`)
      : new RegExp(`${name}=([^, ]+)`).exec(header)?.[1];

  const date = inUrl ? part("Date") : request.headers["x-amz-date"];
  const [accessKey, ...scope] = (part("Credential") ?? "").split("/");
  if (accessKey !== ACCESS_KEY || typeof date !== "string") return false;

  const signedAt = Date.parse(
    date.replace(/(....)(..)(..T..)(..)(..Z)/, "$1-$2-$3:$4:$5"),
  );
  const seconds = inUrl ? Number(part("Expires")) : 15 * 60;
  if (Date.now() > signedAt + seconds * 1000) return false;

  const names = part("SignedHeaders") ?? "";
  const canonical = [
    request.method,
    url.pathname,
    query.filter((item) => !item.startsWith("X-Amz-Signature=")).sort().join("&"),
    ...names.split(";").map((name) => `${name}:${request.headers[name]}`),
    "",
    names,
    inUrl ? "UNSIGNED-PAYLOAD" : request.headers["x-amz-content-sha256"],
  ].join("\n");
  const toSign = [
    "AWS4-HMAC-SHA256",
    date,
    scope.join("/"),
    createHash("sha256").update(canonical).digest("hex"),
  ].join("\n");
  const key = [REGION, "s3", "aws4_request"].reduce<Buffer>(
    hmac,
    hmac(`AWS4${SECRET_KEY}`, date.slice(0, 8)),
  );
  return hmac(key, toSign).toString("hex") === part("Signature");
}
