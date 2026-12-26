import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArchiveBox } from "@/components/illustrations/desk-objects";
import { Button, buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { certificateRoutes } from "@/config/certificate-routes";
import type { SavedCertificate } from "@/lib/certificates/upload-client";

type CertificateSavedProps = {
  certificate: SavedCertificate;
  onAddAnother: () => void;
};

/** Takes the place of the form after a successful upload. */
export function CertificateSaved({
  certificate,
  onAddAnother,
}: CertificateSavedProps) {
  const ref = useRef<HTMLDivElement>(null);
  // Takes keyboard and screen reader users to the new content.
  useEffect(() => ref.current?.focus(), []);

  return (
    <div
      ref={ref}
      role="group"
      aria-label="Certificate saved"
      tabIndex={-1}
      className="focus:outline-none"
    >
      <EmptyState
        illustration={<ArchiveBox size={220} className="w-44 sm:w-55" />}
        title="Your certificate is saved."
      >
        <p className="wrap-anywhere">
          “{certificate.title}” is in your Career Vault. Only you can open it.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={onAddAnother}>Add another</Button>
          <Link
            href={certificateRoutes.details(certificate.id)}
            className={buttonClasses("secondary")}
          >
            See the certificate
          </Link>
        </div>
      </EmptyState>
    </div>
  );
}
