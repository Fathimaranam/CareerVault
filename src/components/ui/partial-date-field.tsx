import { useId } from "react";
import { controlClasses, FieldError, FieldHint, type FieldProps } from "./field";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

type PartialDateFieldProps = FieldProps & {
  /** Read the value with readPartialDate(form, name). */
  name: string;
  /** 2024, 2024-06 or 2024-06-15. */
  defaultValue?: string;
};

/** A date of which the user may know only the year, or the month and year. */
export function PartialDateField({
  name,
  label,
  hint,
  error,
  defaultValue = "",
}: PartialDateFieldProps) {
  const id = useId();
  // Without leading zeros, as in the list of months.
  const [year, month, day] = defaultValue
    .split("-")
    .map((part) => part.replace(/^0/, ""));
  const described =
    [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") ||
    undefined;
  const control = (part: string) => ({
    id: `${id}-${part}`,
    name: `${name}-${part}`,
    "aria-invalid": error ? (true as const) : undefined,
    "aria-describedby": described,
    className: `mt-1 ${controlClasses(Boolean(error))}`,
  });

  return (
    <fieldset>
      <legend className="font-medium">{label}</legend>
      {hint && <FieldHint id={`${id}-hint`}>{hint}</FieldHint>}
      <div className="mt-2 grid grid-cols-[4.5rem_minmax(0,1fr)_5.5rem] gap-3">
        <Part htmlFor={`${id}-day`} label="Day">
          <input {...control("day")} defaultValue={day} inputMode="numeric" maxLength={2} />
        </Part>
        <Part htmlFor={`${id}-month`} label="Month">
          <select {...control("month")} defaultValue={month}>
            <option value="" />
            {MONTHS.map((month, index) => (
              <option key={month} value={index + 1}>
                {month}
              </option>
            ))}
          </select>
        </Part>
        <Part htmlFor={`${id}-year`} label="Year">
          <input {...control("year")} defaultValue={year} inputMode="numeric" maxLength={4} />
        </Part>
      </div>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </fieldset>
  );
}

function Part({
  htmlFor,
  label,
  children,
}: {
  htmlFor: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-sm text-ink-muted">
        {label}
      </label>
      {children}
    </div>
  );
}
