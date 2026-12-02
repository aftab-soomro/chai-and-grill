import { handleError, ok, readJson, readQuery } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { addToCart, clearCart, getCartView, removeFromCart, setCartQuantity } from "@/lib/cart";
import { cartAddSchema, cartRemoveSchema, cartUpdateSchema } from "@/lib/validators";

// GET /api/cart — the logged-in user's cart with live prices and totals.
export async function GET() {
  try {
    const user = await requireUser();
    return ok(await getCartView(user.id));
  } catch (error) {
    return handleError(error);
  }
}

// POST /api/cart — add an item. Body: { menuItemId, variantName?, quantity? }
export async function POST(request) {
  try {
    const user = await requireUser();
    const { menuItemId, variantName, quantity } = cartAddSchema.parse(await readJson(request));
    return ok(await addToCart(user.id, menuItemId, variantName, quantity));
  } catch (error) {
    return handleError(error);
  }
}

// PATCH /api/cart — change quantity. Body: { menuItemId, variantName?, quantity }
export async function PATCH(request) {
  try {
    const user = await requireUser();
    const { menuItemId, variantName, quantity } = cartUpdateSchema.parse(await readJson(request));
    return ok(await setCartQuantity(user.id, menuItemId, variantName, quantity));
  } catch (error) {
    return handleError(error);
  }
}

// DELETE /api/cart?menuItemId=...&variantName=... removes one line; DELETE /api/cart clears the cart.
export async function DELETE(request) {
  try {
    const user = await requireUser();
    const { menuItemId, variantName } = cartRemoveSchema.parse(readQuery(request));
    const cart = menuItemId
      ? await removeFromCart(user.id, menuItemId, variantName)
      : await clearCart(user.id);
    return ok(cart);
  } catch (error) {
    return handleError(error);
  }
}
