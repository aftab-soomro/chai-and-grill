import { handleError, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { listOrdersForUser, placeOrder } from "@/lib/orders";
import { checkoutSchema } from "@/lib/validators";

// GET /api/orders — the logged-in customer's orders, newest first.
export async function GET() {
  try {
    const user = await requireUser();
    return ok({ orders: await listOrdersForUser(user.id) });
  } catch (error) {
    return handleError(error);
  }
}

// POST /api/orders — checkout. Body: { customer: {...}, paymentMethod: "COD" | "ONLINE" }
// The body never contains prices: the server reads the saved cart and prices it from the database.
export async function POST(request) {
  try {
    const user = await requireUser();
    const input = checkoutSchema.parse(await readJson(request));
    const order = await placeOrder(user, input);
    const redirectTo =
      order.paymentMethod === "ONLINE" ? `/orders/${order.id}/pay` : `/orders/${order.id}/success`;
    return ok({ order, redirectTo }, 201);
  } catch (error) {
    return handleError(error);
  }
}
