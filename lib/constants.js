// Shared constants. Plain values only, so this file is safe to import from
// server code, client components, the seed script and next.config.mjs.

export const ORDER_STATUSES = ["RECEIVED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];

// The only path an order may follow. Each step can only move to the next one.
export const STATUS_FLOW = ["RECEIVED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED"];

// Orders the kitchen still has to deal with.
export const ACTIVE_STATUSES = ["RECEIVED", "PREPARING", "OUT_FOR_DELIVERY"];

// Once an order reaches one of these, nothing changes any more (tracking stops polling).
export const FINAL_STATUSES = ["DELIVERED", "CANCELLED"];

export const STATUS_LABELS = {
  RECEIVED: "Order received",
  PREPARING: "Preparing",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

// Text for the admin "move to next status" button, keyed by the CURRENT status.
export const NEXT_STATUS_ACTIONS = {
  RECEIVED: "Start preparing",
  PREPARING: "Send for delivery",
  OUT_FOR_DELIVERY: "Mark delivered",
};

export const PAYMENT_METHODS = ["COD", "ONLINE"];
export const PAYMENT_STATUSES = ["PENDING", "PAID"];
export const PAYMENT_LABELS = {
  COD: "Cash on delivery",
  ONLINE: "Online payment",
};

export const USER_ROLES = ["customer", "admin"];

// Pakistani mobile number: 03 followed by 9 digits, e.g. 03001234567.
export const PHONE_REGEX = /^03\d{9}$/;
// WhatsApp number in international format without "+", e.g. 923001234567.
export const WHATSAPP_REGEX = /^92\d{10}$/;

export const MAX_QTY_PER_ITEM = 20;

// Image hosts that next/image optimises (used by next.config.mjs and FoodImage).
export const IMAGE_HOSTS = ["images.unsplash.com"];

export const TRACKING_POLL_MS = 5000;
export const BOARD_POLL_MS = 10000;

export const AUTH_COOKIE = "cg_session";
