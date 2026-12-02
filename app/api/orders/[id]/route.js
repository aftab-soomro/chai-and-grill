import { handleError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getOrderForViewer } from "@/lib/orders";
import { objectId } from "@/lib/validators";

// GET /api/orders/:id — one order (owner or admin only). Polled by the tracking page.
export async function GET(request, { params }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    return ok({ order: await getOrderForViewer(objectId.parse(id), user) });
  } catch (error) {
    return handleError(error);
  }
}
