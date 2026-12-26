"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createCollection } from "@/lib/certificates/collection-client";
import { CollectionNameForm } from "./collection-name-form";

export function NewCollection() {
  const router = useRouter();
  const [message, setMessage] = useState("");

  return (
    <div>
      <CollectionNameForm
        label="New collection"
        submitLabel="Create collection"
        onSave={async (name) => {
          setMessage("");
          const errors = await createCollection(name);
          if (!errors) {
            setMessage(`“${name.trim()}” is created.`);
            // Asks the server for the page again, now with the new collection.
            router.refresh();
          }
          return errors;
        }}
      />
      <p role="status" className="mt-3 text-sm wrap-anywhere text-ink-muted">
        {message}
      </p>
    </div>
  );
}
