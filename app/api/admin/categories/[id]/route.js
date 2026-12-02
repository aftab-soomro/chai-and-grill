import { fail, handleError, ok, readJson } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { serializeCategory } from "@/lib/menu";
import { uniqueSlug } from "@/lib/slug";
import { categoryUpdateSchema, objectId } from "@/lib/validators";
import Category from "@/models/Category";
import MenuItem from "@/models/MenuItem";

// GET /api/admin/categories/:id
export async function GET(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await connectDB();
    const category = await Category.findById(objectId.parse(id)).lean();
    if (!category) return fail("Category not found.", 404);
    const itemCount = await MenuItem.countDocuments({ category: category._id });
    return ok({ category: { ...serializeCategory(category), itemCount } });
  } catch (error) {
    return handleError(error);
  }
}

// PATCH /api/admin/categories/:id — rename and/or reorder. Body: { name?, sortOrder? }
export async function PATCH(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const categoryId = objectId.parse(id);
    const data = categoryUpdateSchema.parse(await readJson(request));
    await connectDB();

    const updates = { ...data };
    if (data.name) updates.slug = await uniqueSlug(Category, data.name, categoryId);
    const category = await Category.findByIdAndUpdate(categoryId, { $set: updates }, { returnDocument: "after", runValidators: true }).lean();
    if (!category) return fail("Category not found.", 404);
    const itemCount = await MenuItem.countDocuments({ category: category._id });
    return ok({ category: { ...serializeCategory(category), itemCount } });
  } catch (error) {
    return handleError(error);
  }
}

// DELETE /api/admin/categories/:id — only allowed when no menu items use it.
export async function DELETE(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const categoryId = objectId.parse(id);
    await connectDB();

    const itemCount = await MenuItem.countDocuments({ category: categoryId });
    if (itemCount > 0) {
      return fail(
        `This category still has ${itemCount} menu item${itemCount === 1 ? "" : "s"}. Move or delete them first.`,
        409
      );
    }
    const category = await Category.findByIdAndDelete(categoryId).lean();
    if (!category) return fail("Category not found.", 404);
    return ok({ deleted: true, id: String(category._id) });
  } catch (error) {
    return handleError(error);
  }
}
