import {
  CertificateCategory,
  type DatePrecision,
} from "@/generated/prisma/enums";

// Checks the details a user typed for a certificate. Only the title and the
// category are required. The browser uses this too, but only for quick answers.

export type DetailField =
  | "title"
  | "category"
  | "issuer"
  | "issueDate"
  | "academicYear"
  | "semester";

export type CertificateDetails = {
  title: string;
  category: CertificateCategory;
  issuer: string | null;
  issueDate: Date | null;
  issueDatePrecision: DatePrecision | null;
  academicYear: number | null;
  semester: number | null;
};

export type DetailProblems = Partial<Record<DetailField, string>>;

export function checkDetails(
  read: (field: DetailField) => string,
): { details: CertificateDetails } | { problems: DetailProblems } {
  const problems: DetailProblems = {};
  const text = (field: DetailField) => cleanText(read(field));

  const title = text("title");
  if (!title) problems.title = "Enter a title.";

  const category = Object.values(CertificateCategory).find(
    (value) => value === text("category"),
  );
  if (!category) problems.category = "Choose a category.";

  const issued = readIssueDate(text("issueDate"));
  if (!issued) problems.issueDate = "Enter a real date with its year. The day also needs a month.";

  const academicYear = readNumber(text("academicYear"), 1900, 2200);
  if (academicYear === undefined) {
    problems.academicYear = "Choose an academic year from the list.";
  }
  const semester = readNumber(text("semester"), 1, 8);
  if (semester === undefined) {
    problems.semester = "Choose a semester from 1 to 8.";
  }

  if (!category || !issued || academicYear === undefined || semester === undefined || !title) {
    return { problems };
  }
  const issuer = text("issuer") || null;
  return { details: { title, category, issuer, ...issued, academicYear, semester } };
}

/** Removes invisible control characters. PostgreSQL cannot store some of them. */
export function cleanText(value: string) {
  return value.replace(/\p{Cc}+/gu, " ").trim();
}

/** Null if left empty, undefined if it is not allowed. */
export function readNumber(value: string, min: number, max: number) {
  if (!value) return null;
  const number = /^\d{1,4}$/.test(value) ? Number(value) : NaN;
  return number >= min && number <= max ? number : undefined;
}

const PRECISIONS = ["YEAR", "MONTH", "DAY"] as const;

/** Reads 2024, 2024-06 or 2024-06-15. Null if there is no such date. */
function readIssueDate(value: string) {
  if (!value) return { issueDate: null, issueDatePrecision: null };
  if (!/^(19|20|21)\d\d(-\d\d){0,2}$/.test(value)) return null;

  const parts = value.split("-").length;
  const day = value + "-01".repeat(3 - parts);
  const issueDate = new Date(`${day}T00:00:00Z`);
  // JavaScript turns 30 February into 1 March, so compare with what was typed.
  if (Number.isNaN(issueDate.getTime())) return null;
  if (issueDate.toISOString().slice(0, 10) !== day) return null;
  return { issueDate, issueDatePrecision: PRECISIONS[parts - 1] };
}
