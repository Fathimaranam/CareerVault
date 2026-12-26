"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "./button";
import { Notice } from "./notice";

type ConfirmDialogProps = {
  title: string;
  /** What will happen, and what will stay. */
  children: React.ReactNode;
  confirmLabel: string;
  loadingText: string;
  /** Returns what went wrong, or null if it worked. The dialog then stays or closes. */
  onConfirm: () => Promise<string | null>;
  onClose: () => void;
};

/**
 * Asks before something that cannot be undone. Show it only while it is needed.
 * The browser's own dialog keeps the keyboard inside, closes with Escape and
 * gives the focus back afterwards.
 */
export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  loadingText,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Not useEffect: that would close the dialog only after React has removed it,
  // and then the browser does not give the focus back.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  async function handleConfirm() {
    setError(null);
    setIsPending(true);
    const problem = await onConfirm();
    setIsPending(false);
    if (problem) setError(problem);
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onCancel={(event) => {
        // Escape. The page decides when the dialog goes away.
        event.preventDefault();
        if (!isPending) onClose();
      }}
      className="m-auto w-[min(32rem,calc(100vw-2.5rem))] rounded-md border border-line bg-surface p-6 text-ink backdrop:bg-ink/40 sm:p-8"
    >
      <h2 id={`${id}-title`} className="font-serif text-section wrap-anywhere">
        {title}
      </h2>
      <div id={`${id}-text`} className="mt-3 grid gap-3 text-ink-muted">
        {children}
      </div>
      {error && (
        <div className="mt-5">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      <div className="mt-7 flex flex-wrap gap-3">
        {/* First, so that Enter does not delete anything by accident. */}
        {!isPending && (
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        )}
        <Button
          variant="danger"
          isLoading={isPending}
          loadingText={loadingText}
          onClick={handleConfirm}
        >
          {error ? "Try again" : confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
