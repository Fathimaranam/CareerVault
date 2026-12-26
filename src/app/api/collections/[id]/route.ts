import { collectionHandlers } from "@/lib/certificates";

// PATCH /api/collections/<id> renames a collection.
export async function PATCH(
  request: Request,
  { params }: RouteContext<"/api/collections/[id]">,
) {
  return collectionHandlers.rename(request, (await params).id);
}

// DELETE /api/collections/<id> deletes a collection, but not its certificates.
export async function DELETE(
  request: Request,
  { params }: RouteContext<"/api/collections/[id]">,
) {
  return collectionHandlers.removeCollection(request, (await params).id);
}
