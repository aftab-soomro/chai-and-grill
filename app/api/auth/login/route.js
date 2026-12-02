import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { createSessionToken, setSessionCookie, toPublicUser } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";
import User from "@/models/User";

// POST /api/auth/login — check the password and set the session cookie.
export async function POST(request) {
  try {
    const { email, password } = loginSchema.parse(await readJson(request));
    await connectDB();

    // passwordHash has select:false in the schema, so we ask for it explicitly.
    const user = await User.findOne({ email }).select("+passwordHash");
    const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;

    // Same message for "no such email" and "wrong password" so attackers can't probe accounts.
    if (!passwordMatches) return fail("Incorrect email or password.", 401);

    const response = ok({ user: toPublicUser(user) });
    setSessionCookie(response, await createSessionToken(user));
    return response;
  } catch (error) {
    return handleError(error);
  }
}
