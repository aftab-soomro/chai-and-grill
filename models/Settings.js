import mongoose from "mongoose";

// A single settings document for the whole restaurant.
// The unique "key" field guarantees there can only ever be one ("main").
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true, immutable: true },
    restaurantName: { type: String, trim: true, default: "Chai & Grill" },
    phone: { type: String, trim: true, default: "03001112233" },
    whatsappNumber: { type: String, trim: true, default: "923001112233" },
    deliveryCharge: { type: Number, min: 0, default: 150 },
    freeDeliveryAbove: { type: Number, min: 0, default: 2000 },
    isOpen: { type: Boolean, default: true },
    openingHours: { type: String, trim: true, default: "Every day, 7:00 AM – 2:00 AM" },
    tagline: { type: String, trim: true, default: "We Serve Passion" },
    branches: {
      type: [
        new mongoose.Schema(
          {
            name: { type: String, trim: true, required: true },
            address: { type: String, trim: true, required: true },
            phones: { type: [String], default: [] },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
  },
  { timestamps: true, collection: "settings" }
);

export default mongoose.models.Settings || mongoose.model("Settings", settingsSchema);
