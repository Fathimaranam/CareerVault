// What CareerVault needs from any file storage provider. Features use only this
// interface, so changing the provider does not change them. Server code only.

export type FileContent = Uint8Array<ArrayBuffer>;

export type FileToStore = {
  key: string;
  content: FileContent;
  mimeType: string;
  /** The storage compares this with what arrived, and refuses damaged files. */
  sha256: string;
};

/** A download is saved on the device. A preview opens in the browser. */
export type FilePurpose = "download" | "preview";

export type FileToOpen = {
  key: string;
  purpose: FilePurpose;
  /** The name that a saved file gets. */
  fileName: string;
  mimeType: string;
};

// Callers must check who owns a file before using its key here. The storage only
// knows keys, not users.
export interface FileStorage {
  store(file: FileToStore): Promise<void>;
  /** The whole file. Fails with the problem "missing" if it does not exist. */
  read(key: string): Promise<FileContent>;
  /**
   * A web address that opens one file and soon stops working. Anyone who
   * has it can use it until then, so never save or log it.
   */
  createFileUrl(file: FileToOpen): Promise<string>;
  /**
   * Deletes the file for good, including older versions that the provider keeps.
   * If it fails, something may be left. Also succeeds if the file is already
   * gone, so it is safe to repeat.
   */
  remove(key: string): Promise<void>;
}

export type StorageProblem =
  /** Settings are missing or wrong. */
  | "not-configured"
  /** The storage answered, but refused. Usually a wrong key or bucket name. */
  | "refused"
  /** The storage has no such file. */
  | "missing"
  /** The storage did not answer or had a problem of its own. */
  | "unavailable";

/** Its message is safe to log: it never holds a key, an address or a secret. */
export class StorageError extends Error {
  override name = "StorageError";

  constructor(
    readonly problem: StorageProblem,
    message: string,
  ) {
    super(message);
  }
}
