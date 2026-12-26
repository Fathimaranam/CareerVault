"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { Notice } from "@/components/ui/notice";
import { setMembership } from "@/lib/certificates/collection-client";

type CollectionPickerProps = {
  certificateId: string;
  collections: { id: string; name: string }[];
  /** The collections that hold this certificate now. */
  selectedIds: string[];
};

/** One checkbox for each collection. Every change is saved at once. */
export function CollectionPicker({
  certificateId,
  collections,
  selectedIds,
}: CollectionPickerProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Shows a change before the server has confirmed it. When the work below is
  // done, React goes back to `selectedIds`, so a failed change undoes itself.
  const [selected, change] = useOptimistic(
    selectedIds,
    (ids, { id, isMember }: { id: string; isMember: boolean }) =>
      isMember ? [...ids, id] : ids.filter((other) => other !== id),
  );

  function handleChange(id: string, name: string, isMember: boolean) {
    setError("");
    setMessage("");
    startTransition(async () => {
      change({ id, isMember });
      const errors = await setMembership(id, certificateId, isMember);
      // React needs this again after waiting, to keep the box as it is until
      // the new page data has arrived.
      startTransition(() => {
        if (errors) setError(errors.form ?? "This change was not saved.");
        else {
          setMessage(isMember ? `Added to “${name}”.` : `Removed from “${name}”.`);
          router.refresh();
        }
      });
    });
  }

  return (
    <div>
      {error && <Notice tone="error">{error}</Notice>}
      <fieldset>
        <legend className="sr-only">Collections with this certificate</legend>
        {collections.map(({ id, name }) => (
          <label
            key={id}
            className="flex min-h-11 cursor-pointer items-center gap-3 py-1.5"
          >
            <input
              type="checkbox"
              checked={selected.includes(id)}
              onChange={(event) => handleChange(id, name, event.target.checked)}
              className="size-5 shrink-0 cursor-pointer accent-brand"
            />
            <span className="min-w-0 wrap-anywhere">{name}</span>
          </label>
        ))}
      </fieldset>
      <p role="status" className="mt-2 min-h-5 text-sm wrap-anywhere text-ink-muted">
        {message}
      </p>
    </div>
  );
}
