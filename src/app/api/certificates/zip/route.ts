import { certificateHandlers } from "@/lib/certificates";

// POST /api/certificates/zip answers with one ZIP of the chosen certificates.
export const POST = certificateHandlers.zip;
