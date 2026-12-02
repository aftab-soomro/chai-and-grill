import { fail, handleError, ok } from "@/lib/api";
import { getMenuItemById } from "@/lib/menu";
import { objectId } from "@/lib/validators";

// GET /api/menu/:id — one public menu item.
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const item = await getMenuItemById(objectId.parse(id));
    if (!item) return fail("Menu item not found.", 404);
    return ok({ item });
  } catch (error) {
    return handleError(error);
  }
}
