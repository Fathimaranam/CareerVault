import type { FilePolicy } from "@/lib/certificates/file-check";

/**
 * Which certificate files are accepted. Approved on 26 December 2026. JPG and
 * JPEG are two names for the same type.
 *
 * Vercel accepts requests up to 4.5 MB by default. Check the limit of the
 * hosting service before raising this one.
 */
export const certificateFilePolicy: FilePolicy = {
  types: ["pdf", "jpeg", "png"],
  maxBytes: 4 * 1024 * 1024,
};

/**
 * The most that one ZIP download can hold. Approved on 26 December 2026. The
 * server keeps all files in memory until it has checked every one.
 */
export const certificateZipLimits = {
  maxFiles: 100,
  maxBytes: 100 * 1024 * 1024,
};
