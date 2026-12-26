import type { DatePrecision } from "@/generated/prisma/enums";

/**
 * Joins the three parts of a PartialDateField into 2024, 2024-06 or 2024-06-15.
 * Empty if nothing was entered. A missing part in the middle stays visible, as
 * in 2024--15, so that the date check refuses it.
 */
export function readPartialDate(form: FormData, name: string) {
  const [year, month, day] = ["year", "month", "day"].map((part) =>
    String(form.get(`${name}-${part}`) ?? "").trim(),
  );
  const twoDigits = (value: string) => value && value.padStart(2, "0");
  return `${year}-${twoDigits(month)}-${twoDigits(day)}`.replace(/-+$/, "");
}

const LENGTHS: Record<DatePrecision, number> = { YEAR: 4, MONTH: 7, DAY: 10 };

/** The opposite: writes a stored date in the same form. */
export function writePartialDate(
  date: Date | null,
  precision: DatePrecision | null,
) {
  if (!date || !precision) return "";
  return date.toISOString().slice(0, LENGTHS[precision]);
}
