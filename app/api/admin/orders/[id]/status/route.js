import { handleError, ok, readJson } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { changeOrderStatus } from "@/lib/orders";
import { objectId, orderStatusSchema } from "@/lib/validators";

// PATCH /api/admin/orders/:id/status — Body: { status }
// Only the next step in RECEIVED → PREPARING → OUT_FOR_DELIVERY → DELIVERED is allowed,
// or CANCELLED before delivery. Every change is added to statusHistory.
export async function PATCH(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const { status } = orderStatusSchema.parse(await readJson(request));
    return ok({ order: await changeOrderStatus(objectId.parse(id), status) });
  } catch (error) {
    return handleError(error);
  }
}
