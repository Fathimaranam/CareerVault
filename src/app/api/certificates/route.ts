import { certificateHandlers } from "@/lib/certificates";

// POST /api/certificates saves a certificate file with its details.
export const POST = certificateHandlers.upload;
