import type { DatePrecision } from "@/generated/prisma/enums";

// Turns stored certificate details into words.

const DATE_PARTS: Record<DatePrecision, Intl.DateTimeFormatOptions> = {
  DAY: { day: "numeric", month: "long", year: "numeric" },
  MONTH: { month: "long", year: "numeric" },
  YEAR: { year: "numeric" },
};

/** Shows only what the user knew: 15 June 2024, June 2024 or 2024. */
export function formatIssueDate(
  date: Date | null,
  precision: DatePrecision | null,
) {
  if (!date || !precision) return null;
  // The date is stored without a time zone. Using another one could show the
  // day before.
  return new Intl.DateTimeFormat("en-GB", {
    ...DATE_PARTS[precision],
    timeZone: "UTC",
  }).format(date);
}

/** An academic year from the calendar year in which it starts: 2024–25. */
export function formatAcademicYear(start: number) {
  return `${start}–${`${(start + 1) % 100}`.padStart(2, "0")}`;
}

export function formatFileSize(bytes: number) {
  const kilobytes = bytes / 1024;
  if (kilobytes < 1024) return `${Math.max(1, Math.round(kilobytes))} KB`;
  return `${(kilobytes / 1024).toFixed(1)} MB`;
}

export function countCertificates(count: number) {
  return `${count} ${count === 1 ? "certificate" : "certificates"}`;
}
