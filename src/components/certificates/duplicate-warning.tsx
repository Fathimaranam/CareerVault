import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import type { SavedCertificate } from "@/lib/certificates/upload-client";

type DuplicateWarningProps = {
  copies: SavedCertificate[];
  isPending: boolean;
  onKeepBoth: (form: FormData) => void;
  onCancel: () => void;
};

/** Replaces the save button when the user already has the same file (FR-51). */
export function DuplicateWarning({
  copies,
  isPending,
  onKeepBoth,
  onCancel,
}: DuplicateWarningProps) {
  const ref = useRef<HTMLDivElement>(null);
  // The button that was just pressed is gone, so move the focus here.
  useEffect(() => ref.current?.focus(), []);

  return (
    <div
      ref={ref}
      role="group"
      aria-label="Duplicate file"
      tabIndex={-1}
      className="grid max-w-reading gap-5 focus:outline-none"
    >
      <Notice tone="info">
        <p className="font-medium">You already have this exact file.</p>
        <p className="mt-1">
          It is saved as {copies.map(({ title }) => `“${title}”`).join(", ")}.
          Nothing new has been saved yet.
        </p>
      </Notice>
      <div className="flex flex-wrap gap-3">
        {/* Not a submit button, so that Enter in a field never skips the
            warning. */}
        <Button
          isLoading={isPending}
          loadingText="Uploading…"
          onClick={(event) => {
            const form = event.currentTarget.form;
            if (form) onKeepBoth(new FormData(form));
          }}
        >
          Keep both
        </Button>
        {!isPending && (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}
