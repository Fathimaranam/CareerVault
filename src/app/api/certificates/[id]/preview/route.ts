import { certificateHandlers } from "@/lib/certificates";

// GET /api/certificates/<id>/preview shows the original file in the browser.
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/certificates/[id]/preview">,
) {
  return certificateHandlers.preview((await params).id);
}
