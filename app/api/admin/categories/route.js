import { handleError, ok, readJson } from "@/lib/api";
import { getCategoriesWithCounts } from "@/lib/admin";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { serializeCategory } from "@/lib/menu";
import { uniqueSlug } from "@/lib/slug";
import { categoryCreateSchema } from "@/lib/validators";
import Category from "@/models/Category";

// GET /api/admin/categories — all categories with item counts.
export async function GET() {
  try {
    await requireAdmin();
    return ok({ categories: await getCategoriesWithCounts() });
  } catch (error) {
    return handleError(error);
  }
}

// POST /api/admin/categories — create a category. Body: { name, sortOrder? }
export async function POST(request) {
  try {
    await requireAdmin();
    const data = categoryCreateSchema.parse(await readJson(request));
    await connectDB();
    const category = await Category.create({ ...data, slug: await uniqueSlug(Category, data.name) });
    return ok({ category: { ...serializeCategory(category), itemCount: 0 } }, 201);
  } catch (error) {
    return handleError(error);
  }
}
