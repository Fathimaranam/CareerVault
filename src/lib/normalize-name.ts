/**
 * The form of a name that is compared to find duplicates: lowercase, without
 * spaces at the ends, and with single spaces inside. Save it as
 * `normalizedName` next to the name the user typed.
 */
export function normalizeName(name: string) {
  // NFC gives letters such as "é" one form. Keyboards can produce two.
  return name.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();
}
