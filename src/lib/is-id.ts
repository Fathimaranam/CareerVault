/**
 * True if the text has the form of a record ID. The database refuses to search
 * for anything else, so check values that come from an address first.
 */
export function isId(text: string) {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(text);
}
