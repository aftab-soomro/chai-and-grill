import { HttpError, fail, handleError, ok, readJson } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { serializeMenuItem } from "@/lib/menu";
import { uniqueSlug } from "@/lib/slug";
import { menuItemUpdateSchema, objectId } from "@/lib/validators";
import Cart from "@/models/Cart";
import Category from "@/models/Category";
import MenuItem from "@/models/MenuItem";

// PATCH /api/admin/menu/:id — update any subset of fields
// (also used for the quick toggles: availability, stock, deal, popular).
export async function PATCH(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const itemId = objectId.parse(id);
    const data = menuItemUpdateSchema.parse(await readJson(request));
    await connectDB();

    if (data.category && !(await Category.exists({ _id: data.category }))) {
      throw new HttpError(400, "Please choose a valid category.");
    }
    const updates = { ...data };
    if (data.name) updates.slug = await uniqueSlug(MenuItem, data.name, itemId);
    if (data.isDeal === false) updates.dealIncludes = [];
    // With sizes, the item's price is the cheapest size (shown as "From Rs …").
    if (data.variants?.length > 0) updates.price = Math.min(...data.variants.map((variant) => variant.price));

    const item = await MenuItem.findByIdAndUpdate(itemId, { $set: updates }, { returnDocument: "after", runValidators: true })
      .populate("category", "name slug sortOrder")
      .lean();
    if (!item) return fail("Menu item not found.", 404);
    return ok({ item: serializeMenuItem(item) });
  } catch (error) {
    return handleError(error);
  }
}

// DELETE /api/admin/menu/:id — remove an item. Past orders keep their own snapshot,
// and the item is taken out of every saved cart.
export async function DELETE(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await connectDB();
    const item = await MenuItem.findByIdAndDelete(objectId.parse(id)).lean();
    if (!item) return fail("Menu item not found.", 404);
    await Cart.updateMany({}, { $pull: { items: { menuItem: item._id } } });
    return ok({ deleted: true, id: String(item._id) });
  } catch (error) {
    return handleError(error);
  }
}
