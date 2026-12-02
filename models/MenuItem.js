import mongoose from "mongoose";

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, default: "", maxlength: 300 },
    // Prices are whole Pakistani rupees (no paisa).
    price: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: "Price must be a whole number of rupees" },
    },
    image: { type: String, trim: true, default: "" },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    isAvailable: { type: Boolean, default: true },
    // null = unlimited stock. A number = portions left; checkout decrements it atomically.
    stock: {
      type: Number,
      default: null,
      min: 0,
      validate: {
        validator: (value) => value === null || Number.isInteger(value),
        message: "Stock must be a whole number",
      },
    },
    isDeal: { type: Boolean, default: false },
    dealIncludes: { type: [String], default: [] },
    isPopular: { type: Boolean, default: false },
  },
  { timestamps: true, collection: "menuitems" }
);

export default mongoose.models.MenuItem || mongoose.model("MenuItem", menuItemSchema);
