import { collectionHandlers } from "@/lib/certificates";

type Context = RouteContext<"/api/collections/[id]/certificates/[certificateId]">;

// PUT puts a certificate into a collection. DELETE takes it out again. Neither
// changes the certificate.

export async function PUT(request: Request, { params }: Context) {
  const { id, certificateId } = await params;
  return collectionHandlers.add(request, id, certificateId);
}

export async function DELETE(request: Request, { params }: Context) {
  const { id, certificateId } = await params;
  return collectionHandlers.remove(request, id, certificateId);
}
