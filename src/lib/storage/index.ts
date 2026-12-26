import { StorageError, type FileStorage } from "@/lib/storage/file-storage";
import { createS3Storage } from "@/lib/storage/s3-storage";

// Chooses the file storage from the settings. Use this only in server code.

type Settings = Record<string, string | undefined>;

export function createStorage(settings: Settings): FileStorage {
  const read = (name: string) => {
    const value = settings[name]?.trim();
    if (value) return value;
    throw new StorageError("not-configured", `${name} is not set.`);
  };

  return createS3Storage({
    endpoint: checkEndpoint(read("STORAGE_ENDPOINT")),
    region: read("STORAGE_REGION"),
    bucket: read("STORAGE_BUCKET"),
    accessKeyId: read("STORAGE_ACCESS_KEY_ID"),
    secretAccessKey: read("STORAGE_SECRET_ACCESS_KEY"),
  });
}

function checkEndpoint(value: string) {
  const url = URL.canParse(value) ? new URL(value) : null;
  // Files must travel encrypted. The exception is a storage on this computer.
  const isLocal = url?.protocol === "http:" && url.hostname === "127.0.0.1";
  // A path is a common mistake. The bucket's name is a setting of its own.
  if (url && url.pathname === "/" && (url.protocol === "https:" || isLocal)) {
    return url.origin;
  }
  throw new StorageError(
    "not-configured",
    "STORAGE_ENDPOINT must start with https:// and have nothing after the host.",
  );
}

let storage: FileStorage | undefined;

/**
 * The application's file storage. Settings are read on first use, so everything
 * else keeps working when they are missing.
 */
export function getStorage(): FileStorage {
  return (storage ??= createStorage(process.env));
}
