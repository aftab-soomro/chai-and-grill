import { connectDB } from "@/lib/db";
import { escapeRegex } from "@/lib/utils";
import Category from "@/models/Category";
import MenuItem from "@/models/MenuItem";

// Menu queries shared by server pages and the /api/menu routes.

export function serializeCategory(category) {
  return {
    id: String(category._id),
    name: category.name,
    slug: category.slug,
    sortOrder: category.sortOrder,
  };
}

export function serializeMenuItem(item) {
  const category = item.category && item.category.name ? serializeCategory(item.category) : null;
  return {
    id: String(item._id),
    name: item.name,
    slug: item.slug,
    description: item.description || "",
    price: item.price,
    image: item.image || "",
    category,
    isAvailable: item.isAvailable,
    stock: item.stock ?? null,
    isDeal: item.isDeal,
    dealIncludes: item.dealIncludes || [],
    isPopular: item.isPopular,
  };
}

/** Menu tab order: category sortOrder, then available items first, then A–Z. */
export function sortMenuItems(items) {
  return [...items].sort(
    (a, b) =>
      (a.category?.sortOrder ?? 999) - (b.category?.sortOrder ?? 999) ||
      Number(b.isAvailable) - Number(a.isAvailable) ||
      a.name.localeCompare(b.name)
  );
}

export async function getCategories() {
  await connectDB();
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 }).lean();
  return categories.map(serializeCategory);
}

/**
 * @param {{ category?: string, q?: string, isDeal?: boolean, isPopular?: boolean, limit?: number }} options
 *   category = category slug, q = free-text search
 */
export async function getMenuItems({ category, q, isDeal, isPopular, limit } = {}) {
  await connectDB();
  const filter = {};

  if (category) {
    const found = await Category.findOne({ slug: category }).select("_id").lean();
    if (!found) return [];
    filter.category = found._id;
  }
  if (q) {
    // escapeRegex stops users from injecting regex syntax into the search.
    const pattern = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: pattern }, { description: pattern }, { dealIncludes: pattern }];
  }
  if (typeof isDeal === "boolean") filter.isDeal = isDeal;
  if (typeof isPopular === "boolean") filter.isPopular = isPopular;

  let query = MenuItem.find(filter)
    .populate("category", "name slug sortOrder")
    .sort({ isAvailable: -1, name: 1 });
  if (limit) query = query.limit(limit);

  const items = await query.lean();
  return sortMenuItems(items.map(serializeMenuItem));
}

export async function getMenuItemById(id) {
  await connectDB();
  const item = await MenuItem.findById(id).populate("category", "name slug sortOrder").lean();
  return item ? serializeMenuItem(item) : null;
}
