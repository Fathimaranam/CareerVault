import { navigation } from "@/config/navigation";

const vault = navigation.careerVault.href;

export const certificateRoutes = {
  list: vault,
  /** The list with a message that a certificate was deleted. */
  listAfterDeletion: `${vault}?status=deleted`,
  add: `${vault}/certificates/new`,
  details: (id: string) => `${vault}/certificates/${id}`,
  edit: (id: string) => `${vault}/certificates/${id}/edit`,
  collections: `${vault}/collections`,
  collection: (id: string) => `${vault}?collection=${id}`,
  api: (id: string) => `/api/certificates/${id}`,
  zip: "/api/certificates/zip",
  // These two answer with a file, not a page. Use a plain <a> for them.
  download: (id: string) => `/api/certificates/${id}/download`,
  preview: (id: string) => `/api/certificates/${id}/preview`,
};

/**
 * Tells the browser how large a complete ZIP is. Next.js removes the usual
 * header for this, "content-length", from the answers of our API routes.
 */
export const ZIP_SIZE_HEADER = "x-zip-size";
