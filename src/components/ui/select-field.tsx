import { controlClasses, Field, type FieldProps } from "./field";

export type SelectOption = { value: string; label: string };

type SelectFieldProps = Omit<
  React.ComponentProps<"select">,
  "id" | "className" | "children"
> &
  FieldProps & {
    name: string;
    /** The first choice, which means that nothing is chosen. */
    emptyLabel: string;
    options: SelectOption[];
  };

/** A labelled dropdown. Uses the device's own list, which works well on phones. */
export function SelectField({
  label,
  hint,
  error,
  emptyLabel,
  options,
  ...select
}: SelectFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <select
          {...select}
          {...control}
          className={`mt-2 ${controlClasses(Boolean(error))}`}
        >
          <option value="">{emptyLabel}</option>
          {options.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
