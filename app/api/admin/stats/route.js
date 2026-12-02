import { handleError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getDashboardStats } from "@/lib/stats";

// GET /api/admin/stats — dashboard numbers (admin only).
export async function GET() {
  try {
    await requireAdmin();
    return ok(await getDashboardStats());
  } catch (error) {
    return handleError(error);
  }
}
