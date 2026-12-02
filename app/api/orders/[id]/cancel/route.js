import { handleError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { cancelOrderByCustomer } from "@/lib/orders";
import { objectId } from "@/lib/validators";

// POST /api/orders/:id/cancel — the customer cancels their own order (only while RECEIVED).
export async function POST(request, { params }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    return ok({ order: await cancelOrderByCustomer(objectId.parse(id), user) });
  } catch (error) {
    return handleError(error);
  }
}
