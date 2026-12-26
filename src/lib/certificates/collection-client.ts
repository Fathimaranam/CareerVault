import { sendRequest, type RequestErrors } from "@/lib/api-client";
import { sendDeletion } from "@/lib/certificates/certificate-client";
import { checkCollectionName } from "@/lib/certificates/collection-name";

// Changes collections from the browser. Each function returns what went wrong,
// or null if it worked. The server checks everything again.

type Result = Promise<RequestErrors | null>;

const ADDRESS = "/api/collections";

export const createCollection = (name: string) => saveName("POST", ADDRESS, name);

export const renameCollection = (id: string, name: string) =>
  saveName("PATCH", `${ADDRESS}/${id}`, name);

export const deleteCollection = (id: string) => sendDeletion(`${ADDRESS}/${id}`);

export async function setMembership(
  collectionId: string,
  certificateId: string,
  isMember: boolean,
): Result {
  const answer = await sendRequest(
    `${ADDRESS}/${collectionId}/certificates/${certificateId}`,
    { method: isMember ? "PUT" : "DELETE" },
  );
  return answer.ok ? null : answer.errors;
}

async function saveName(method: string, url: string, value: string): Result {
  const checked = checkCollectionName(value);
  if ("problem" in checked) return { fields: { name: checked.problem } };
  const answer = await sendRequest(url, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(checked),
  });
  return answer.ok ? null : answer.errors;
}
