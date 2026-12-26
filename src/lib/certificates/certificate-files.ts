import { createHash, randomUUID } from "node:crypto";
import type { PrismaClient } from "@/generated/prisma/client";
import {
  cleanText,
  type CertificateDetails,
} from "@/lib/certificates/details";
import { checkZipSelection } from "@/lib/certificates/zip-limits";
import { isId } from "@/lib/is-id";
import {
  StorageError,
  type FileContent,
  type FilePurpose,
  type FileStorage,
} from "@/lib/storage/file-storage";
import { createZip, uniqueNames, type ZipEntry } from "@/lib/zip";

// Keeps certificate records and their stored files together. Server code only.
//
// `userId` must come from the session. Every search includes it, so another
// user's certificate looks exactly like one that does not exist.

/** Removing a file takes several requests to the storage. */
const REMOVE_TIMEOUT_MS = 60_000;
/** Faster than one by one, without flooding the storage. */
const READS_AT_ONCE = 6;

type NewCertificate = {
  details: CertificateDetails;
  file: { name: string; mimeType: string; content: FileContent };
  /** The user saw the duplicate warning and chose to continue. */
  keepCopy: boolean;
};

/**
 * A new place in the storage. The random part cannot be guessed or repeated.
 * The file's own name is left out, because it may contain private details.
 */
export function createStorageKey(userId: string) {
  return `users/${userId}/certificates/${randomUUID()}`;
}

export function createCertificateFiles(
  prisma: PrismaClient,
  getStorage: () => FileStorage,
) {
  /** Finds a certificate's file, but only for its owner. */
  async function findOwn(userId: string, id: string) {
    if (!isId(id)) return null;
    return prisma.certificate.findUnique({
      where: { id_userId: { id, userId } },
      select: { storageKey: true, originalFileName: true, mimeType: true },
    });
  }

  return {
    /**
     * Saves the file and then its record. If the user already has the same file,
     * nothing is saved and the copies are returned for a warning (FR-51).
     */
    async upload(userId: string, { details, file, keepCopy }: NewCertificate) {
      const storage = getStorage();
      const sha256 = fingerprint(file.content);

      if (!keepCopy) {
        const copies = await prisma.certificate.findMany({
          where: { userId, sha256 },
          select: { id: true, title: true },
          orderBy: { createdAt: "asc" },
        });
        if (copies.length > 0) return { copies };
      }

      const storageKey = createStorageKey(userId);
      try {
        await storage.store({
          key: storageKey,
          content: file.content,
          mimeType: file.mimeType,
          sha256,
        });
      } catch (error) {
        // The file may have arrived even though the answer did not.
        await discard(storage, storageKey);
        throw error;
      }

      const select = { id: true, title: true };
      try {
        const certificate = await prisma.certificate.create({
          data: {
            ...details,
            userId,
            originalFileName: cleanText(file.name),
            mimeType: file.mimeType,
            sizeBytes: file.content.length,
            sha256,
            storageKey,
          },
          select,
        });
        return { certificate };
      } catch (error) {
        // The connection can break after the database saved the record. Then the
        // upload worked, and the file must stay.
        const certificate = await prisma.certificate
          .findUnique({ where: { storageKey }, select })
          .catch(() => null);
        if (certificate) return { certificate };

        await discard(storage, storageKey);
        throw error;
      }
    },

    /** A temporary address of the file, or null if the user has no such file. */
    async createFileUrl(userId: string, id: string, purpose: FilePurpose) {
      const found = await findOwn(userId, id);
      if (!found) return null;
      return getStorage().createFileUrl({
        purpose,
        key: found.storageKey,
        fileName: found.originalFileName,
        mimeType: found.mimeType,
      });
    },

    /**
     * Deletes the certificate, its file and its collection memberships for good.
     * False if the user has no such certificate.
     *
     * The database keeps its part open until the file is gone. If the storage
     * fails, the database undoes everything and the user can try again.
     */
    async remove(userId: string, id: string) {
      const found = await findOwn(userId, id);
      if (!found) return false;
      const storage = getStorage();
      const where = { id, userId };
      let isFileGone = false;

      try {
        return await prisma.$transaction(
          async (transaction) => {
            const { count } = await transaction.certificate.deleteMany({ where });
            // Another request has just deleted it.
            if (count === 0) return false;
            await storage.remove(found.storageKey);
            isFileGone = true;
            return true;
          },
          { maxWait: 10_000, timeout: REMOVE_TIMEOUT_MS },
        );
      } catch (error) {
        if (!isFileGone) throw error;
        // Only the last step failed. A record without its file helps nobody.
        await prisma.certificate.deleteMany({ where });
        return true;
      }
    },

    /**
     * Collects the original files for one ZIP. Every file is compared with its
     * fingerprint. If a single one is not right, there is no ZIP (FR-53).
     */
    async createZip(userId: string, requestedIds: string[]) {
      const ids = [...new Set(requestedIds)];
      const tooMany = checkZipSelection(ids.map(() => 0));
      if (tooMany) return { tooLarge: tooMany };
      if (!ids.every(isId)) return "not-found";

      const rows = await prisma.certificate.findMany({
        where: { userId, id: { in: ids } },
        select: {
          title: true,
          storageKey: true,
          originalFileName: true,
          sizeBytes: true,
          sha256: true,
          createdAt: true,
        },
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      });
      if (rows.length === 0 || rows.length !== ids.length) return "not-found";
      const tooLarge = checkZipSelection(rows.map((row) => row.sizeBytes));
      if (tooLarge) return { tooLarge };

      const storage = getStorage();
      const names = uniqueNames(rows.map((row) => row.originalFileName));
      const entries: ZipEntry[] = [];
      for (let start = 0; start < rows.length; start += READS_AT_ONCE) {
        const group = rows.slice(start, start + READS_AT_ONCE);
        const contents = await Promise.all(
          group.map((row) => readOriginal(storage, row)),
        );
        for (const [index, content] of contents.entries()) {
          const { title, createdAt } = group[index];
          if (!content) return { unusable: title };
          const name = names[start + index];
          entries.push({ name, content, date: createdAt });
        }
      }
      return { parts: createZip(entries) };
    },
  };
}

/** The file, or null if it is missing or not the one that was uploaded. */
async function readOriginal(
  storage: FileStorage,
  { storageKey, sha256 }: { storageKey: string; sha256: string },
) {
  try {
    const content = await storage.read(storageKey);
    return fingerprint(content) === sha256 ? content : null;
  } catch (error) {
    if (error instanceof StorageError && error.problem === "missing") return null;
    throw error;
  }
}

function fingerprint(content: FileContent) {
  return createHash("sha256").update(content).digest("hex");
}

export type CertificateFiles = ReturnType<typeof createCertificateFiles>;

/** Removes a file that has no record. Nobody could find or delete it later. */
async function discard(storage: FileStorage, key: string) {
  const remove = () => storage.remove(key);
  await remove()
    .catch(remove)
    .catch(() => {
      console.error("[certificates] A file without a record may be left.");
    });
}
