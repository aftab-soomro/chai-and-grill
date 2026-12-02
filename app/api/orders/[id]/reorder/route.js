import { HttpError, fail, handleError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { reorderToCart } from "@/lib/cart";
import { getOrderForViewer } from "@/lib/orders";
import { objectId } from "@/lib/validators";

// POST /api/orders/:id/reorder — put the items of a past order back into the cart.
export async function POST(request, { params }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const order = await getOrderForViewer(objectId.parse(id), user);
    if (order.userId !== user.id) throw new HttpError(403, "You can only reorder your own orders.");

    const result = await reorderToCart(user.id, order.items);
    if (result.added.length === 0) {
      return fail("None of the items from this order can be added right now (unavailable, sold out or already at the limit).", 409);
    }
    return ok(result);
  } catch (error) {
    return handleError(error);
  }
}
