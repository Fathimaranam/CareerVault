"use client";

import { useState } from "react";
import { Notice } from "@/components/ui/notice";
import { certificateRoutes } from "@/config/certificate-routes";

type CertificatePreviewProps = { id: string; title: string; mimeType: string };

/** Shows the original file on the page. */
export function CertificatePreview({
  id,
  title,
  mimeType,
}: CertificatePreviewProps) {
  const [hasFailed, setHasFailed] = useState(false);
  const address = certificateRoutes.preview(id);
  const name = `Preview of “${title}”`;

  if (hasFailed) {
    return (
      <Notice tone="error">
        The preview did not open. Reload the page to try again, or download the
        file.
      </Notice>
    );
  }

  if (mimeType === "application/pdf") {
    return (
      <>
        <iframe
          src={address}
          title={name}
          className="h-[75vh] min-h-96 w-full rounded-md border border-line bg-surface"
        />
        <p className="mt-2 text-sm text-ink-muted">
          Some phones cannot show a PDF here. Open it in a new tab instead.
        </p>
      </>
    );
  }

  return (
    // Not next/image: it would send the private file through a shared cache.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={address}
      alt={name}
      onError={() => setHasFailed(true)}
      className="max-h-[80vh] max-w-full rounded-md border border-line bg-surface"
    />
  );
}
