import { z } from "zod";
import {
  MAX_QTY_PER_ITEM,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PHONE_REGEX,
  WHATSAPP_REGEX,
} from "@/lib/constants";

// zod schemas for EVERY API input. Unknown fields are stripped automatically,
// so a client can never sneak in fields like `role` or `price`.

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id.");

const phone = z.string().trim().regex(PHONE_REGEX, "Enter a mobile number like 03001234567.");
const email = z.string().trim().toLowerCase().email("Enter a valid email address.");
const quantity = z
  .number("Quantity must be a number.")
  .int("Quantity must be a whole number.")
  .min(1, "Quantity must be at least 1.")
  .max(MAX_QTY_PER_ITEM, `You can order up to ${MAX_QTY_PER_ITEM} of each item.`);

// ── Auth ──────────────────────────────────────────────────────
export const signupSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(60, "Name is too long."),
  email,
  phone,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password is too long.")
    .regex(/[A-Za-z]/, "Password needs at least one letter.")
    .regex(/\d/, "Password needs at least one number."),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Please enter your password."),
});

// ── Menu (public) ─────────────────────────────────────────────
export const menuQuerySchema = z.object({
  category: z.string().trim().max(80).regex(/^[a-z0-9-]*$/, "Invalid category.").optional(),
  q: z.string().trim().max(60, "Search text is too long.").optional(),
});

// ── Cart ──────────────────────────────────────────────────────
// Size name, e.g. "Large". Empty for items without sizes. The server checks it exists.
const variantName = z.string().trim().max(40, "Size name is too long.");

export const cartAddSchema = z.object({
  menuItemId: objectId,
  variantName: variantName.optional().default(""),
  quantity: quantity.default(1),
});

export const cartUpdateSchema = z.object({
  menuItemId: objectId,
  variantName: variantName.optional().default(""),
  quantity,
});

export const cartRemoveSchema = z.object({
  menuItemId: objectId.optional(), // missing = clear the whole cart
  variantName: variantName.optional().default(""),
});

// ── Checkout ──────────────────────────────────────────────────
export const checkoutSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, "Please enter the receiver's name.").max(60, "Name is too long."),
    phone,
    altPhone: z
      .string()
      .trim()
      .refine((value) => value === "" || PHONE_REGEX.test(value), "Alternative number must look like 03001234567.")
      .optional()
      .default(""),
    address: z
      .string()
      .trim()
      .min(5, "Please enter your house/flat number and area.")
      .max(200, "Address is too long."),
    streetAddress: z
      .string()
      .trim()
      .min(3, "Please enter your street or a nearby landmark.")
      .max(200, "Street address is too long."),
    notes: z.string().trim().max(300, "Notes must be under 300 characters.").optional().default(""),
  }),
  paymentMethod: z.enum(PAYMENT_METHODS, "Choose Cash on Delivery or Online payment."),
});

// ── Admin: menu items ─────────────────────────────────────────
const imageUrl = z.union([
  z.literal(""),
  z
    .string()
    .trim()
    .url("Image must be a valid URL.")
    .refine((value) => value.startsWith("https://"), "Image URL must start with https://"),
]);

const menuItemFields = {
  name: z.string().trim().min(2, "Name is too short.").max(80, "Name is too long."),
  description: z.string().trim().max(300, "Description must be under 300 characters."),
  price: z
    .number("Price must be a number.")
    .int("Price must be a whole number of rupees.")
    .min(1, "Price must be at least Rs 1.")
    .max(100000, "Price looks too high."),
  image: imageUrl,
  category: objectId,
  isAvailable: z.boolean(),
  // null = unlimited stock
  stock: z
    .number("Stock must be a number.")
    .int("Stock must be a whole number.")
    .min(0, "Stock can't be negative.")
    .max(100000, "Stock looks too high.")
    .nullable(),
  isDeal: z.boolean(),
  dealIncludes: z.array(z.string().trim().min(1).max(80)).max(15, "A deal can list up to 15 items."),
  isPopular: z.boolean(),
  // Optional sizes; when present, the item's `price` is set to the lowest size price.
  variants: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Each size needs a name.").max(40, "Size name is too long."),
        price: z
          .number("Size price must be a number.")
          .int("Size price must be a whole number of rupees.")
          .min(1, "Size price must be at least Rs 1.")
          .max(100000, "Size price looks too high."),
      })
    )
    .max(10, "An item can have up to 10 sizes.")
    .refine(
      (list) => new Set(list.map((variant) => variant.name.toLowerCase())).size === list.length,
      "Each size must have a different name."
    ),
};

export const menuItemCreateSchema = z.object({
  ...menuItemFields,
  description: menuItemFields.description.default(""),
  image: imageUrl.default(""),
  isAvailable: menuItemFields.isAvailable.default(true),
  stock: menuItemFields.stock.default(null),
  isDeal: menuItemFields.isDeal.default(false),
  dealIncludes: menuItemFields.dealIncludes.default([]),
  isPopular: menuItemFields.isPopular.default(false),
  variants: menuItemFields.variants.default([]),
});

// PATCH: every field optional, no defaults (missing fields stay unchanged).
export const menuItemUpdateSchema = z
  .object(menuItemFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Nothing to update.");

// ── Admin: categories ─────────────────────────────────────────
const categoryFields = {
  name: z.string().trim().min(2, "Category name is too short.").max(40, "Category name is too long."),
  sortOrder: z.number("Sort order must be a number.").int().min(0).max(999),
};

export const categoryCreateSchema = z.object({
  ...categoryFields,
  sortOrder: categoryFields.sortOrder.default(0),
});

export const categoryUpdateSchema = z
  .object(categoryFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Nothing to update.");

// ── Admin: orders ─────────────────────────────────────────────
export const adminOrdersQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES, "Unknown order status.").optional(),
  limit: z.coerce.number().int().min(1).max(200).default(100),
});

export const orderStatusSchema = z.object({
  status: z.enum(["PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"], "Invalid status."),
});

// ── Admin: settings ───────────────────────────────────────────
export const settingsUpdateSchema = z
  .object({
    restaurantName: z.string().trim().min(2, "Restaurant name is too short.").max(60),
    phone: z.string().trim().regex(/^0\d{9,10}$/, "Phone must be 10–11 digits and start with 0."),
    whatsappNumber: z
      .string()
      .trim()
      .regex(WHATSAPP_REGEX, "WhatsApp number must look like 923001234567 (country code, no +)."),
    deliveryCharge: z.number("Delivery charge must be a number.").int().min(0).max(5000),
    freeDeliveryAbove: z.number("Free delivery amount must be a number.").int().min(0).max(100000),
    isOpen: z.boolean(),
    openingHours: z.string().trim().min(3, "Opening hours are too short.").max(120),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Nothing to update.");
