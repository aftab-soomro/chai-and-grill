// Small pure helpers used on the server, in the browser and by the seed script.

/** Formats a whole-rupee amount as "Rs 1,250". Deterministic (no Intl), so server and browser match. */
export function formatPrice(amount) {
  const value = Math.round(Number(amount) || 0);
  const sign = value < 0 ? "-" : "";
  const digits = String(Math.abs(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${sign}Rs ${digits}`;
}

/** "Chicken Tikka" + "Large" -> "Chicken Tikka (Large)"; items without sizes keep their plain name. */
export function itemLabel(name, variantName) {
  return variantName ? `${name} (${variantName})` : name;
}

/** "Chai & Drinks" -> "chai-and-drinks" */
export function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Escapes user text so it can be used safely inside a RegExp (search box). */
export function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Pakistan Standard Time is UTC+5 all year round (no daylight saving),
// so shifting by a fixed 5 hours gives the local time on any server (Vercel runs in UTC).
const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function toPkt(date) {
  return new Date(new Date(date).getTime() + PKT_OFFSET_MS);
}

/** "3:05 PM" in Pakistan time. */
export function formatTime(date) {
  const d = toPkt(date);
  const hours = d.getUTCHours();
  const minutes = String(d.getUTCMinutes()).padStart(2, "0");
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${minutes} ${suffix}`;
}

/** "2 Dec 2026" in Pakistan time. */
export function formatDate(date) {
  const d = toPkt(date);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** "2 Dec 2026, 3:05 PM" in Pakistan time. */
export function formatDateTime(date) {
  return `${formatDate(date)}, ${formatTime(date)}`;
}

/** The moment today started (00:00) in Pakistan, returned as a normal Date. */
export function startOfTodayPKT(now = new Date()) {
  const d = toPkt(now);
  d.setUTCHours(0, 0, 0, 0);
  return new Date(d.getTime() - PKT_OFFSET_MS);
}

/** "just now", "5 min ago", "2 h ago", or a date for anything older than a day. */
export function timeAgo(date, now = Date.now()) {
  const seconds = Math.max(0, Math.round((now - new Date(date).getTime()) / 1000));
  if (seconds < 45) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return formatDate(date);
}

/** Converts Mongoose documents (ObjectIds, Dates) into plain JSON-safe objects for client components. */
export function toPlain(value) {
  return JSON.parse(JSON.stringify(value));
}

/** Only allow internal redirects like "/checkout" — blocks open redirects such as "//evil.com". */
export function safeRedirectPath(path, fallback = "/") {
  if (typeof path === "string" && path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\")) {
    return path;
  }
  return fallback;
}

/** Builds a click-to-chat WhatsApp link with a pre-filled message. */
export function buildWhatsAppLink(number, message) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
