import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import type { CertificateDetails } from "@/lib/certificates/details";
import type { CertificateFilters } from "@/lib/certificates/filters";
import { isId } from "@/lib/is-id";
import { normalizeName } from "@/lib/normalize-name";

// Reads and organizes a user's certificates and collections. Server code only.
//
// `userId` must come from the session. Every query includes it, so another
// user's records look exactly like records that do not exist.

// The storage key and the file's fingerprint are left out on purpose. Pages
// never need them.
const shownDetails = {
  id: true,
  title: true,
  category: true,
  issuer: true,
  issueDate: true,
  issueDatePrecision: true,
  academicYear: true,
  semester: true,
  sizeBytes: true,
} satisfies Prisma.CertificateSelect;

export type ListedCertificate = Prisma.CertificateGetPayload<{
  select: typeof shownDetails;
}>;

const hasCode = (error: unknown, code: string) =>
  (error as { code?: string }).code === code;

export function createVault(prisma: PrismaClient) {
  return {
    /** The certificates that match every filter, the last added first. */
    listCertificates(userId: string, filters: CertificateFilters) {
      const { q, category, year, semester, collection } = filters;
      const words = q.split(/\s+/).filter(Boolean);

      return prisma.certificate.findMany({
        where: {
          userId,
          category,
          academicYear: year,
          semester,
          memberships: collection
            ? { some: { collectionId: collection, userId } }
            : undefined,
          // Every word must be in the title or in the issuer.
          AND: words.map((word) => {
            const contains = {
              contains: escapePattern(word),
              mode: "insensitive" as const,
            };
            return { OR: [{ title: contains }, { issuer: contains }] };
          }),
        },
        select: shownDetails,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      });
    },

    /** The academic years that the user's certificates have, newest first. */
    async listAcademicYears(userId: string) {
      const rows = await prisma.certificate.findMany({
        where: { userId, academicYear: { not: null } },
        distinct: ["academicYear"],
        select: { academicYear: true },
        orderBy: { academicYear: "desc" },
      });
      return rows.flatMap(({ academicYear }) => academicYear ?? []);
    },

    async hasCertificates(userId: string) {
      const first = await prisma.certificate.findFirst({
        where: { userId },
        select: { id: true },
      });
      return first !== null;
    },

    /** One certificate with the IDs of its collections, or null. */
    async getCertificate(userId: string, id: string) {
      if (!isId(id)) return null;
      const found = await prisma.certificate.findUnique({
        where: { id_userId: { id, userId } },
        select: {
          ...shownDetails,
          originalFileName: true,
          mimeType: true,
          createdAt: true,
          memberships: { select: { collectionId: true } },
        },
      });
      if (!found) return null;
      const { memberships, ...certificate } = found;
      return {
        ...certificate,
        collectionIds: memberships.map(({ collectionId }) => collectionId),
      };
    },

    /** Changes only the details. The file and the collections stay as they are. */
    async updateDetails(
      userId: string,
      id: string,
      details: CertificateDetails,
    ) {
      if (!isId(id)) return false;
      const { count } = await prisma.certificate.updateMany({
        where: { id, userId },
        data: details,
      });
      return count > 0;
    },

    /** The user's collections in alphabetical order, with their sizes. */
    async listCollections(userId: string) {
      const rows = await prisma.certificateCollection.findMany({
        where: { userId },
        select: {
          id: true,
          name: true,
          _count: { select: { memberships: true } },
        },
        orderBy: { normalizedName: "asc" },
      });
      return rows.map(({ id, name, _count }) => ({
        id,
        name,
        count: _count.memberships,
      }));
    },

    // For the next two, the database itself refuses a name that the user
    // already has. Checking first would miss two requests at the same moment.

    async createCollection(userId: string, name: string) {
      try {
        return await prisma.certificateCollection.create({
          data: { userId, name, normalizedName: normalizeName(name) },
          select: { id: true, name: true },
        });
      } catch (error) {
        if (hasCode(error, "P2002")) return "name-taken";
        throw error;
      }
    },

    async renameCollection(userId: string, id: string, name: string) {
      if (!isId(id)) return "not-found";
      try {
        const { count } = await prisma.certificateCollection.updateMany({
          where: { id, userId },
          data: { name, normalizedName: normalizeName(name) },
        });
        return count > 0 ? "renamed" : "not-found";
      } catch (error) {
        if (hasCode(error, "P2002")) return "name-taken";
        throw error;
      }
    },

    /** The database also deletes the memberships, but never a certificate. */
    async deleteCollection(userId: string, id: string) {
      if (!isId(id)) return false;
      const { count } = await prisma.certificateCollection.deleteMany({
        where: { id, userId },
      });
      return count > 0;
    },

    /** False if the user does not have both. Adding twice changes nothing. */
    async addToCollection(
      userId: string,
      collectionId: string,
      certificateId: string,
    ) {
      if (!isId(collectionId) || !isId(certificateId)) return false;
      try {
        const link = { userId, collectionId, certificateId };
        const { count } = await prisma.collectionMembership.createMany({
          data: [link],
          skipDuplicates: true,
        });
        // An existing link is skipped before the database checks its owner, so
        // it may be another user's.
        return (
          count > 0 ||
          (await prisma.collectionMembership.count({ where: link })) > 0
        );
      } catch (error) {
        // The database checks that both sides belong to this user.
        if (hasCode(error, "P2003")) return false;
        throw error;
      }
    },

    /** Removes only the link. The certificate and its file stay. */
    async removeFromCollection(
      userId: string,
      collectionId: string,
      certificateId: string,
    ) {
      if (!isId(collectionId) || !isId(certificateId)) return;
      await prisma.collectionMembership.deleteMany({
        where: { userId, collectionId, certificateId },
      });
    },
  };
}

export type Vault = ReturnType<typeof createVault>;

/** In a database search, % and _ mean "anything". Here they mean themselves. */
function escapePattern(word: string) {
  return word.replace(/[\\%_]/g, "\\$&");
}
