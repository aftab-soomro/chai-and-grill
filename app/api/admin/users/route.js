import { handleError, ok } from "@/lib/api";
import { getUsersWithOrderCounts } from "@/lib/admin";
import { requireAdmin } from "@/lib/auth";

// GET /api/admin/users — every user with their order count and total spent (no password hashes).
export async function GET() {
  try {
    await requireAdmin();
    return ok({ users: await getUsersWithOrderCounts() });
  } catch (error) {
    return handleError(error);
  }
}
