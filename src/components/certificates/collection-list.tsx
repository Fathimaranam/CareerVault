"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { certificateRoutes } from "@/config/certificate-routes";
import {
  deleteCollection,
  renameCollection,
} from "@/lib/certificates/collection-client";
import { countCertificates } from "@/lib/certificates/format";
import { CollectionNameForm } from "./collection-name-form";

type Collection = { id: string; name: string; count: number };

export function CollectionList({ collections }: { collections: Collection[] }) {
  const [message, setMessage] = useState("");
  const messageRef = useRef<HTMLParagraphElement>(null);

  return (
    <>
      {/* Takes the focus after a deletion, because the row's button is gone. */}
      <p
        ref={messageRef}
        role="status"
        tabIndex={-1}
        className="wrap-anywhere text-ink-muted not-empty:mb-4 focus:outline-none"
      >
        {message}
      </p>
      {collections.length > 0 ? (
        <ul className="divide-y divide-line border-y border-line">
          {collections.map((collection) => (
            <CollectionRow
              key={collection.id}
              collection={collection}
              onDeleted={() => {
                flushSync(() =>
                  setMessage(
                    `“${collection.name}” is deleted. Its certificates are still in your vault.`,
                  ),
                );
                messageRef.current?.focus();
              }}
            />
          ))}
        </ul>
      ) : (
        <div className="border-y border-line py-8">
          <p className="font-medium">You have no collections yet.</p>
          <p className="mt-1 text-ink-muted">
            Create one, then open a certificate to put it there.
          </p>
        </div>
      )}
    </>
  );
}

type CollectionRowProps = { collection: Collection; onDeleted: () => void };

function CollectionRow({ collection, onDeleted }: CollectionRowProps) {
  const { id, name, count } = collection;
  const router = useRouter();
  const [isRenaming, setIsRenaming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  function close() {
    // The button must be back on the page before it can take the focus.
    flushSync(() => setIsRenaming(false));
    buttonRef.current?.focus();
  }

  if (isRenaming) {
    return (
      <li className="py-5">
        <CollectionNameForm
          label={`New name for “${name}”`}
          submitLabel="Save name"
          initialName={name}
          takeFocus
          onCancel={close}
          onSave={async (newName) => {
            const errors = await renameCollection(id, newName);
            if (!errors) {
              close();
              router.refresh();
            }
            return errors;
          }}
        />
      </li>
    );
  }

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 py-4">
      <div className="min-w-0 wrap-anywhere">
        <h3 className="font-serif text-record font-medium">
          <Link
            href={certificateRoutes.collection(id)}
            className="hover:text-brand hover:underline hover:underline-offset-4"
          >
            {name}
          </Link>
        </h3>
        <p className="mt-0.5 text-sm text-ink-muted">{countCertificates(count)}</p>
      </div>
      <div className="flex gap-3">
        <Button
          ref={buttonRef}
          variant="secondary"
          aria-label={`Rename “${name}”`}
          onClick={() => setIsRenaming(true)}
        >
          Rename
        </Button>
        <Button
          variant="secondary"
          aria-label={`Delete “${name}”`}
          onClick={() => setIsDeleting(true)}
        >
          Delete
        </Button>
      </div>
      {isDeleting && (
        <ConfirmDialog
          title={`Delete the collection “${name}”?`}
          confirmLabel="Delete collection"
          loadingText="Deleting…"
          onClose={() => setIsDeleting(false)}
          onConfirm={async () => {
            const problem = await deleteCollection(id);
            if (problem) return problem;
            setIsDeleting(false);
            onDeleted();
            router.refresh();
            return null;
          }}
        >
          <p>
            Only the collection is deleted. Its certificates stay in your vault
            and in your other collections.
          </p>
        </ConfirmDialog>
      )}
    </li>
  );
}
