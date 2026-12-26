import { certificateFilePolicy } from "@/config/certificate-files";
import { createCertificateFiles } from "@/lib/certificates/certificate-files";
import { createCollectionHandlers } from "@/lib/certificates/collection-handlers";
import { createCertificateHandlers } from "@/lib/certificates/request-handlers";
import { createVault } from "@/lib/certificates/vault";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { getStorage } from "@/lib/storage";

// Connects the certificate code to the real session, database and storage.

export const certificateFiles = createCertificateFiles(prisma, getStorage);

export const vault = createVault(prisma);

// src/lib/auth.ts has already checked that this setting exists.
const origin = new URL(process.env.BETTER_AUTH_URL!).origin;

export const certificateHandlers = createCertificateHandlers({
  getUser: getCurrentUser,
  files: certificateFiles,
  vault,
  policy: certificateFilePolicy,
  origin,
});

export const collectionHandlers = createCollectionHandlers({
  getUser: getCurrentUser,
  vault,
  origin,
});
