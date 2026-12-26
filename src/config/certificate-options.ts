import type { CertificateCategory } from "@/generated/prisma/enums";
import { formatAcademicYear } from "@/lib/certificates/format";

// The choices offered for a certificate's details.

/** In the order of the SRS (FR-47). TypeScript reports a missing category. */
export const categoryLabels: Record<CertificateCategory, string> = {
  COURSE: "Course",
  WORKSHOP: "Workshop",
  INTERNSHIP: "Internship",
  COMPETITION: "Competition",
  ACHIEVEMENT: "Achievement",
  CONFERENCE: "Conference",
  VOLUNTEERING: "Volunteering",
  OTHER: "Other",
};

export const categoryOptions = Object.entries(categoryLabels).map(
  ([value, label]) => ({ value, label }),
);

export const semesterOptions = Array.from({ length: 8 }, (_, index) => ({
  value: `${index + 1}`,
  label: `Semester ${index + 1}`,
}));

const YEARS_BACK = 15;

/**
 * The newest first. `saved` is the year of a certificate being edited: it may be
 * outside the range and must not get lost. The value is the year in which the
 * academic year starts.
 */
export function academicYearOptions(currentYear: number, saved?: number | null) {
  const starts = Array.from(
    { length: YEARS_BACK + 1 },
    (_, index) => currentYear - index,
  );
  if (saved && !starts.includes(saved)) starts.push(saved);
  return starts
    .sort((a, b) => b - a)
    .map((start) => ({ value: `${start}`, label: formatAcademicYear(start) }));
}
