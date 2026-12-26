import { controlClasses, Field, type FieldProps } from "./field";

export type TextFieldProps = Omit<
  React.ComponentProps<"input">,
  "id" | "className"
> &
  FieldProps & {
    name: string;
    /** A small control inside the right end of the input. */
    endControl?: React.ReactNode;
  };

// The browser draws the button inside a file input. "file:" styles that button.
const fileClasses =
  "cursor-pointer py-2 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-sunken file:px-3 file:py-1.5 file:font-medium file:text-ink";

/** A labelled input. */
export function TextField({
  label,
  hint,
  error,
  endControl,
  type = "text",
  ...input
}: TextFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <div className="relative mt-2">
          <input
            {...input}
            {...control}
            type={type}
            className={`${controlClasses(Boolean(error))} ${
              endControl ? "pr-20" : ""
            } ${type === "file" ? fileClasses : ""}`}
          />
          {endControl && (
            <div className="absolute inset-y-0 right-0 flex">{endControl}</div>
          )}
        </div>
      )}
    </Field>
  );
}

/** A text field with the right keyboard and browser suggestions for an email. */
export function EmailField(props: Omit<TextFieldProps, "type">) {
  return (
    <TextField
      autoComplete="email"
      autoCapitalize="none"
      spellCheck={false}
      {...props}
      type="email"
    />
  );
}

/** Lets the user choose a file. `accept` only filters the list of files. */
export function FileField(
  props: Omit<TextFieldProps, "type" | "accept"> & { accept: string },
) {
  return <TextField {...props} type="file" />;
}
