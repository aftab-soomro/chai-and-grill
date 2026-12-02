import { handleError, ok } from "@/lib/api";
import { clearSessionCookie } from "@/lib/auth";

// POST /api/auth/logout — delete the session cookie.
export async function POST() {
  try {
    const response = ok({ loggedOut: true });
    clearSessionCookie(response);
    return response;
  } catch (error) {
    return handleError(error);
  }
}
