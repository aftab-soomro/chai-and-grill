import mongoose from "mongoose";
import { MAX_QTY_PER_ITEM } from "../lib/constants.js";

const cartItemSchema = new mongoose.Schema(
  {
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem", required: true },
    // Chosen size ("" for items without sizes). The same item in two sizes = two separate lines.
    variantName: { type: String, trim: true, default: "" },
    quantity: { type: Number, required: true, min: 1, max: MAX_QTY_PER_ITEM },
  },
  { _id: false }
);

// One cart per user, stored in MongoDB so it follows the user across devices.
// Prices are NOT stored here — they are always read fresh from MenuItem.
const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: { type: [cartItemSchema], default: [] },
  },
  { timestamps: { createdAt: false, updatedAt: true }, collection: "carts" }
);

export default mongoose.models.Cart || mongoose.model("Cart", cartSchema);
