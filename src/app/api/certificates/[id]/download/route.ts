import { certificateHandlers } from "@/lib/certificates";

// GET /api/certificates/<id>/download leads to the original file.
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/certificates/[id]/download">,
) {
  return certificateHandlers.download((await params).id);
}
