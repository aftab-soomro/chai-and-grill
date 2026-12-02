import { handleError, ok, readQuery } from "@/lib/api";
import { getMenuItems } from "@/lib/menu";
import { menuQuerySchema } from "@/lib/validators";

// GET /api/menu?category=<slug>&q=<search> — public menu.
export async function GET(request) {
  try {
    const { category, q } = menuQuerySchema.parse(readQuery(request));
    const items = await getMenuItems({ category: category || undefined, q: q || undefined });
    return ok({ items });
  } catch (error) {
    return handleError(error);
  }
}
