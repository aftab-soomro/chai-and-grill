import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Lower numbers are shown first in the menu tabs.
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "categories" }
);

export default mongoose.models.Category || mongoose.model("Category", categorySchema);
