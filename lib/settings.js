import { connectDB } from "@/lib/db";
import Settings from "@/models/Settings";

// Used if the database can't be reached while rendering the page shell.
export const DEFAULT_SETTINGS = {
  restaurantName: "Chai & Grill — Express Kitchen",
  phone: "03074266555",
  whatsappNumber: "923074266555",
  deliveryCharge: 150,
  freeDeliveryAbove: 2000,
  isOpen: true,
  openingHours: "Every day, 7:00 AM – 2:00 AM",
  tagline: "We Serve Passion",
  branches: [],
};

export function serializeSettings(settings) {
  return {
    restaurantName: settings.restaurantName,
    phone: settings.phone,
    whatsappNumber: settings.whatsappNumber,
    deliveryCharge: settings.deliveryCharge,
    freeDeliveryAbove: settings.freeDeliveryAbove,
    isOpen: settings.isOpen,
    openingHours: settings.openingHours,
    tagline: settings.tagline || "",
    branches: (settings.branches || []).map((branch) => ({
      name: branch.name,
      address: branch.address,
      phones: branch.phones || [],
    })),
  };
}

/** Returns the single settings document, creating it with defaults if it doesn't exist yet. */
export async function getSettings() {
  await connectDB();
  const settings = await Settings.findOneAndUpdate(
    { key: "main" },
    { $setOnInsert: { key: "main" } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  ).lean();
  return serializeSettings(settings);
}
