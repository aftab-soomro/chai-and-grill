import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { connectDB } from "@/lib/db";
import { HttpError } from "@/lib/api";
import { AUTH_COOKIE } from "@/lib/constants";
import User from "@/models/User";

const SESSION_DAYS = 7;

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_SECRET is missing or too short. Set it in .env.local (see .env.example).");
  }
  return new TextEncoder().encode(secret);
}

/** Signs a JWT whose subject is the user's id. */
export async function createSessionToken(user) {
  return new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(user._id))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(getSecret());
}

const cookieOptions = {
  httpOnly: true, // JavaScript in the browser cannot read it (protects against XSS token theft)
  secure: process.env.NODE_ENV === "production", // HTTPS only in production
  sameSite: "lax", // not sent on cross-site POSTs (CSRF protection)
  path: "/",
};

export function setSessionCookie(response, token) {
  response.cookies.set(AUTH_COOKIE, token, { ...cookieOptions, maxAge: SESSION_DAYS * 24 * 60 * 60 });
}

export function clearSessionCookie(response) {
  response.cookies.set(AUTH_COOKIE, "", { ...cookieOptions, maxAge: 0 });
}

/** The safe subset of a user that we send to the browser. */
export function toPublicUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };
}

/**
 * Returns the logged-in user, or null.
 * The token proves WHO the user is; the role is read fresh from the database,
 * so demoting an admin takes effect immediately.
 * React's cache() makes repeated calls during one page render hit the DB only once.
 */
export const getCurrentUser = cache(async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return null;

  const secret = getSecret();
  let payload;
  try {
    ({ payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] }));
  } catch {
    return null; // expired, malformed or tampered token
  }

  await connectDB();
  const user = await User.findById(payload.sub).lean();
  return user ? toPublicUser(user) : null;
});

/**
 * Requires a logged-in user.
 * - In API routes: throws a 401 HttpError (turned into JSON by handleError).
 * - In pages/layouts: pass { redirectTo: "/current-path" } to redirect to the login page instead.
 */
export async function requireUser({ redirectTo } = {}) {
  const user = await getCurrentUser();
  if (!user) {
    if (redirectTo) redirect(`/login?next=${encodeURIComponent(redirectTo)}`);
    throw new HttpError(401, "Please log in to continue.");
  }
  return user;
}

/**
 * Requires a logged-in ADMIN.
 * - API routes: 401 when logged out, 403 when logged in without the admin role.
 * - Pages/layouts (with redirectTo): redirect to login, or to /forbidden for non-admins.
 */
export async function requireAdmin({ redirectTo } = {}) {
  const user = await requireUser({ redirectTo });
  if (user.role !== "admin") {
    if (redirectTo) redirect("/forbidden");
    throw new HttpError(403, "Admins only. You don't have permission to do this.");
  }
  return user;
}
