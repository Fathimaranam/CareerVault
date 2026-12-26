import { categoryLabels } from "@/config/certificate-options";
import type { CertificateCategory } from "@/generated/prisma/enums";
import { cleanText, readNumber } from "@/lib/certificates/details";
import { isId } from "@/lib/is-id";

// The search and the filters are part of the page's address, such as
// /career-vault?q=python&category=COURSE. So they survive a refresh, and the
// Back button returns to them.

export type CertificateFilters = {
  q: string;
  category?: CertificateCategory;
  year?: number;
  semester?: number;
  collection?: string;
};

type SearchParams = Record<string, string | string[] | undefined>;

const MAX_SEARCH_LENGTH = 200;

/** Reads the filters from an address. Values that make no sense are ignored. */
export function readFilters(params: SearchParams): CertificateFilters {
  const read = (name: string) => {
    const value = params[name];
    return typeof value === "string" ? value : "";
  };
  const category = read("category");
  const collection = read("collection");

  return {
    q: cleanText(read("q")).slice(0, MAX_SEARCH_LENGTH),
    category: Object.hasOwn(categoryLabels, category)
      ? (category as CertificateCategory)
      : undefined,
    year: readNumber(read("year"), 1900, 2200) ?? undefined,
    semester: readNumber(read("semester"), 1, 8) ?? undefined,
    collection: isId(collection) ? collection.toLowerCase() : undefined,
  };
}

export function hasFilters(filters: CertificateFilters) {
  return Object.values(filters).some(Boolean);
}
