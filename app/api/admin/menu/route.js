import { HttpError, handleError, ok, readJson } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getMenuItems, serializeMenuItem } from "@/lib/menu";
import { uniqueSlug } from "@/lib/slug";
import { menuItemCreateSchema } from "@/lib/validators";
import Category from "@/models/Category";
import MenuItem from "@/models/MenuItem";

// GET /api/admin/menu — every menu item, including unavailable ones (admin only).
export async function GET() {
  try {
    await requireAdmin();
    return ok({ items: await getMenuItems() });
  } catch (error) {
    return handleError(error);
  }
}

// POST /api/admin/menu — create a menu item.
export async function POST(request) {
  try {
    await requireAdmin();
    const data = menuItemCreateSchema.parse(await readJson(request));
    await connectDB();
    if (!(await Category.exists({ _id: data.category }))) throw new HttpError(400, "Please choose a valid category.");

    const created = await MenuItem.create({
      ...data,
      // With sizes, the item's price is the cheapest size (shown as "From Rs …").
      price: data.variants.length > 0 ? Math.min(...data.variants.map((variant) => variant.price)) : data.price,
      dealIncludes: data.isDeal ? data.dealIncludes : [],
      slug: await uniqueSlug(MenuItem, data.name),
    });
    const item = await MenuItem.findById(created._id).populate("category", "name slug sortOrder").lean();
    return ok({ item: serializeMenuItem(item) }, 201);
  } catch (error) {
    return handleError(error);
  }
}
