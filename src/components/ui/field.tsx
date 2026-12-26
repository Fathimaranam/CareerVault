import { useId } from "react";

export type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
};

type ControlProps = {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

/**
 * The label, hint and error around one input or dropdown. `children` receives
 * the settings that connect them to it for screen readers.
 */
export function Field({
  label,
  hint,
  error,
  children,
}: FieldProps & { children: (control: ControlProps) => React.ReactNode }) {
  const id = useId();
  const hintId = hint && `${id}-hint`;
  const errorId = error && `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      {hint && <FieldHint id={hintId}>{hint}</FieldHint>}
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby":
          [hintId, errorId].filter(Boolean).join(" ") || undefined,
      })}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

type TextProps = { id?: string; children: React.ReactNode };

export function FieldHint({ id, children }: TextProps) {
  return (
    <p id={id} className="mt-0.5 text-sm text-ink-muted">
      {children}
    </p>
  );
}

export function FieldError({ id, children }: TextProps) {
  return (
    <p id={id} className="mt-2 text-sm font-medium text-danger">
      {children}
    </p>
  );
}

/** The look that inputs and dropdowns share. */
export function controlClasses(hasError: boolean) {
  return `min-h-12 w-full rounded-md border bg-surface px-3.5 text-base ${
    hasError ? "border-danger ring-1 ring-danger" : "border-field"
  }`;
}
