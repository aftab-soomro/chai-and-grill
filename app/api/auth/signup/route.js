import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { createSessionToken, setSessionCookie, toPublicUser } from "@/lib/auth";
import { signupSchema } from "@/lib/validators";
import User from "@/models/User";

// POST /api/auth/signup — create a customer account and log them in.
export async function POST(request) {
  try {
    const data = signupSchema.parse(await readJson(request));
    await connectDB();

    if (await User.exists({ email: data.email })) {
      return fail("An account with this email already exists. Try logging in instead.", 409);
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    // Role is always "customer" here — admins can't be created through the public API.
    const user = await User.create({
      name: data.name,
      email: data.email,
      phone: data.phone,
      passwordHash,
      role: "customer",
    });

    const response = ok({ user: toPublicUser(user) }, 201);
    setSessionCookie(response, await createSessionToken(user));
    return response;
  } catch (error) {
    return handleError(error);
  }
}
