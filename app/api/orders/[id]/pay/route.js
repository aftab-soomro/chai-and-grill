import { handleError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { payForOrder } from "@/lib/orders";
import { objectId } from "@/lib/validators";

// POST /api/orders/:id/pay — SIMULATED online payment (demo, no real money).
export async function POST(request, { params }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    return ok({ order: await payForOrder(objectId.parse(id), user) });
  } catch (error) {
    return handleError(error);
  }
}
