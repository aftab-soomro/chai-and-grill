import { fail, handleError, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";

// GET /api/auth/me — who is logged in?
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("You are not logged in.", 401);
    return ok({ user });
  } catch (error) {
    return handleError(error);
  }
}
