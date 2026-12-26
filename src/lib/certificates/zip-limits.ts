import { certificateZipLimits } from "@/config/certificate-files";
import { countCertificates } from "@/lib/certificates/format";

/**
 * Explains why a selection does not fit into one ZIP file, or returns undefined
 * if it fits. The browser asks this before the download, the server decides.
 */
export function checkZipSelection(
  sizes: number[],
  { maxFiles, maxBytes } = certificateZipLimits,
) {
  const total = sizes.reduce((sum, size) => sum + size, 0);
  if (sizes.length <= maxFiles && total <= maxBytes) return undefined;
  return `This is too much for one ZIP file. Select at most ${countCertificates(maxFiles)} with ${maxBytes / 1024 / 1024} MB in total.`;
}
