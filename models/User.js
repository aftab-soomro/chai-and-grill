import mongoose from "mongoose";
import { USER_ROLES } from "../lib/constants.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    // Only the bcrypt hash is stored, never the password itself.
    // select: false means queries leave it out unless we ask for it explicitly (login).
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, default: "customer" },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: "users" }
);

// Reuse the compiled model when Next.js hot-reloads this file.
export default mongoose.models.User || mongoose.model("User", userSchema);
