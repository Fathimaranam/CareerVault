"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { certificateRoutes } from "@/config/certificate-routes";
import { deleteCertificate } from "@/lib/certificates/certificate-client";

export function DeleteCertificate({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [isAsking, setIsAsking] = useState(false);

  return (
    <>
      <Button variant="secondary" onClick={() => setIsAsking(true)}>
        Delete
      </Button>
      {isAsking && (
        <ConfirmDialog
          title={`Delete “${title}”?`}
          confirmLabel="Delete for good"
          loadingText="Deleting…"
          onClose={() => setIsAsking(false)}
          onConfirm={async () => {
            const problem = await deleteCertificate(id);
            if (problem) return problem;
            setIsAsking(false);
            // The Back button must not lead to a certificate that is gone.
            router.replace(certificateRoutes.listAfterDeletion);
            router.refresh();
            return null;
          }}
        >
          <p>
            This deletes the original file and the details you entered. It
            cannot be undone.
          </p>
          <p>
            Your collections stay, without this certificate. Details from it
            that you confirmed in your Career Profile stay too.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}
