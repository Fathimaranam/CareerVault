import { cleanText } from "@/lib/certificates/details";

export const COLLECTION_NAME_MAX_LENGTH = 100;

export const NAME_TAKEN =
  "You already have a collection with this name. Capital letters and extra spaces make no difference.";

/** Both the browser and the server use this check. */
export function checkCollectionName(
  value: unknown,
): { name: string } | { problem: string } {
  const name = typeof value === "string" ? cleanText(value) : "";
  if (!name) return { problem: "Enter a name." };
  if (name.length > COLLECTION_NAME_MAX_LENGTH) {
    return {
      problem: `Use at most ${COLLECTION_NAME_MAX_LENGTH} characters.`,
    };
  }
  return { name };
}
