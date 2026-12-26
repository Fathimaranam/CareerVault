import {
  checkCollectionName,
  NAME_TAKEN,
} from "@/lib/certificates/collection-name";
import type { Vault } from "@/lib/certificates/vault";
import {
  createAnswers,
  invalid,
  json,
  problem,
} from "@/lib/request-answers";

// Answers the web requests that change collections.

type Setup = {
  getUser: () => Promise<{ id: string } | null>;
  vault: Vault;
  origin: string;
};

// A name is short. Anything much larger is a mistake or an attack.
const MAX_BODY_BYTES = 4096;

export function createCollectionHandlers({ getUser, vault, origin }: Setup) {
  const { change } = createAnswers({ getUser, origin, logName: "collections" });
  const notFound = (what: string) =>
    problem(404, "not-found", `This ${what} does not exist.`);

  return {
    create: (request: Request) =>
      change(request, async (userId) => {
        const checked = await readName(request);
        if ("problem" in checked) return invalid({ name: checked.problem });
        const collection = await vault.createCollection(userId, checked.name);
        return collection === "name-taken"
          ? invalid({ name: NAME_TAKEN }, 409)
          : json(201, { collection });
      }),

    rename: (request: Request, id: string) =>
      change(request, async (userId) => {
        const checked = await readName(request);
        if ("problem" in checked) return invalid({ name: checked.problem });
        const result = await vault.renameCollection(userId, id, checked.name);
        if (result === "not-found") return notFound("collection");
        if (result === "name-taken") return invalid({ name: NAME_TAKEN }, 409);
        return json(200, { collection: { id, name: checked.name } });
      }),

    removeCollection: (request: Request, id: string) =>
      change(request, async (userId) =>
        (await vault.deleteCollection(userId, id))
          ? json(200, { deleted: true })
          : notFound("collection"),
      ),

    add: (request: Request, id: string, certificateId: string) =>
      change(request, async (userId) =>
        (await vault.addToCollection(userId, id, certificateId))
          ? json(200, { isMember: true })
          : notFound("collection or certificate"),
      ),

    // The result is the same whether or not the link existed.
    remove: (request: Request, id: string, certificateId: string) =>
      change(request, async (userId) => {
        await vault.removeFromCollection(userId, id, certificateId);
        return json(200, { isMember: false });
      }),
  };
}

async function readName(request: Request) {
  const size = Number(request.headers.get("content-length"));
  if (!size || size > MAX_BODY_BYTES) return checkCollectionName(null);
  const body = await request.json().catch(() => null);
  return checkCollectionName(body?.name);
}
