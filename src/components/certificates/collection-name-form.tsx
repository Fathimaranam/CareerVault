"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Form, type FormErrors } from "@/components/ui/form";
import { TextField } from "@/components/ui/text-field";
import type { RequestErrors } from "@/lib/api-client";
import { COLLECTION_NAME_MAX_LENGTH } from "@/lib/certificates/collection-name";

type CollectionNameFormProps = {
  label: string;
  submitLabel: string;
  initialName?: string;
  /** Puts the cursor into the field, for a form that opens on request. */
  takeFocus?: boolean;
  /** Returns what went wrong, or null if the name was saved. */
  onSave: (name: string) => Promise<RequestErrors | null>;
  onCancel?: () => void;
};

/** One name field, for creating and for renaming a collection. */
export function CollectionNameForm({
  label,
  submitLabel,
  initialName = "",
  takeFocus = false,
  onSave,
  onCancel,
}: CollectionNameFormProps) {
  const [name, setName] = useState(initialName);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit() {
    setErrors({});
    setIsPending(true);
    const problems = await onSave(name);
    setIsPending(false);
    if (problems) setErrors(problems);
    else setName(initialName);
  }

  return (
    <Form errors={errors} isPending={isPending} onSubmit={handleSubmit}>
      <TextField
        label={label}
        name="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={COLLECTION_NAME_MAX_LENGTH}
        autoComplete="off"
        autoFocus={takeFocus}
        required
        error={errors.fields?.name}
      />
      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          variant={onCancel ? "primary" : "secondary"}
          isLoading={isPending}
          loadingText="Saving…"
        >
          {submitLabel}
        </Button>
        {onCancel && !isPending && (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </Form>
  );
}
