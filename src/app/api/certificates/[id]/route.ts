import { certificateHandlers } from "@/lib/certificates";

type Context = RouteContext<"/api/certificates/[id]">;

/** Changes the details. The file stays as it is. */
export async function PATCH(request: Request, { params }: Context) {
  return certificateHandlers.edit(request, (await params).id);
}

/** Deletes the certificate and its file for good. */
export async function DELETE(request: Request, { params }: Context) {
  return certificateHandlers.remove(request, (await params).id);
}
