import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { HttpError } from "@/lib/api";
import { calculateTotals, sumLines } from "@/lib/pricing";
import { getSettings } from "@/lib/settings";
import { paymentGateway } from "@/lib/payment";
import { FINAL_STATUSES, PAYMENT_LABELS, STATUS_FLOW, STATUS_LABELS } from "@/lib/constants";
import { formatPrice, itemLabel } from "@/lib/utils";
import { objectId } from "@/lib/validators";
import { priceFor } from "@/lib/cart";
import Cart from "@/models/Cart";
import Counter from "@/models/Counter";
import MenuItem from "@/models/MenuItem";
import Order from "@/models/Order";

// All order business rules live here, so API routes and pages stay thin.

export function serializeOrder(order) {
  return {
    id: String(order._id),
    orderNumber: order.orderNumber,
    userId: String(order.user?._id ?? order.user),
    items: order.items.map((item) => ({
      menuItemId: item.menuItem ? String(item.menuItem) : null,
      name: item.name,
      variantName: item.variantName || "",
      price: item.price,
      quantity: item.quantity,
      lineTotal: item.price * item.quantity,
    })),
    subtotal: order.subtotal,
    deliveryCharge: order.deliveryCharge,
    total: order.total,
    customer: {
      name: order.customer.name,
      phone: order.customer.phone,
      altPhone: order.customer.altPhone || "",
      address: order.customer.address,
      streetAddress: order.customer.streetAddress,
      notes: order.customer.notes || "",
    },
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    paymentRef: order.paymentRef || "",
    paidAt: order.paidAt ? new Date(order.paidAt).toISOString() : null,
    status: order.status,
    statusHistory: (order.statusHistory || []).map((entry) => ({
      status: entry.status,
      at: new Date(entry.at).toISOString(),
    })),
    createdAt: new Date(order.createdAt).toISOString(),
    updatedAt: new Date(order.updatedAt || order.createdAt).toISOString(),
  };
}

/** Atomically takes the next number: CG-1001, CG-1002, ... */
async function nextOrderNumber() {
  const counter = await Counter.findOneAndUpdate(
    { _id: "order" },
    { $inc: { seq: 1 } },
    { returnDocument: "after", upsert: true }
  );
  return `CG-${1000 + counter.seq}`;
}

/** Gives stock back, e.g. when an order is cancelled. Unlimited (null) items are left alone. */
export async function releaseStock(lines) {
  await Promise.all(
    lines
      .filter((line) => line.menuItem)
      .map((line) =>
        MenuItem.updateOne({ _id: line.menuItem, stock: { $ne: null } }, { $inc: { stock: line.quantity } })
      )
  );
}

/**
 * Decrements stock for every line with a CONDITIONAL update:
 *   "subtract N only if stock >= N right now".
 * MongoDB runs each update atomically, so two customers can never buy the last portion twice.
 * If any line fails, everything already taken is given back and the order is rejected.
 */
async function reserveStock(lines) {
  const reserved = [];
  for (const line of lines) {
    const result = await MenuItem.updateOne(
      { _id: line.menuItem, isAvailable: true, stock: { $gte: line.quantity } },
      { $inc: { stock: -line.quantity } }
    );
    if (result.modifiedCount === 1) {
      reserved.push(line);
      continue;
    }

    // Nothing was decremented: either the item has unlimited stock (fine) or it just ran out.
    const fresh = await MenuItem.findById(line.menuItem).select("name stock isAvailable").lean();
    if (fresh && fresh.isAvailable && fresh.stock === null) continue;

    await releaseStock(reserved);
    const label = itemLabel(line.name, line.variantName);
    if (!fresh || !fresh.isAvailable) {
      throw new HttpError(409, `${label} is no longer available. Please remove it from your cart.`);
    }
    throw new HttpError(
      409,
      fresh.stock === 0
        ? `Sorry, ${label} just sold out. Please remove it from your cart.`
        : `Sorry, only ${fresh.stock} × ${line.name} left. Please reduce the quantity in your cart.`
    );
  }
  return reserved;
}

/** Checkout: turns the user's saved cart into an order. Prices come ONLY from the database. */
export async function placeOrder(user, { customer, paymentMethod }) {
  await connectDB();
  const settings = await getSettings();
  if (!settings.isOpen) {
    throw new HttpError(409, `Restaurant is closed right now, so we can't take orders. Opening hours: ${settings.openingHours}.`);
  }

  const cart = await Cart.findOne({ user: user.id }).populate("items.menuItem").lean();
  const lines = (cart?.items || []).filter((line) => line.menuItem);
  if (lines.length === 0) throw new HttpError(400, "Your cart is empty. Add something from the menu first.");

  // Stock is counted per menu item, across all of its sizes.
  const quantityPerItem = new Map();
  for (const { menuItem: item, quantity } of lines) {
    const id = String(item._id);
    quantityPerItem.set(id, (quantityPerItem.get(id) || 0) + quantity);
  }

  // Check every line up front so the message names the exact problem item.
  // Price snapshot taken from the database at this moment — the size price for sized items.
  const orderLines = lines.map(({ menuItem: item, variantName = "", quantity }) => {
    const label = itemLabel(item.name, variantName);
    if (!item.isAvailable) {
      throw new HttpError(409, `${label} is currently unavailable. Please remove it from your cart.`);
    }
    const totalForItem = quantityPerItem.get(String(item._id));
    if (item.stock !== null && item.stock < totalForItem) {
      throw new HttpError(
        409,
        item.stock === 0
          ? `${item.name} is out of stock. Please remove it from your cart.`
          : `Only ${item.stock} × ${item.name} left in stock. Please reduce the quantity.`
      );
    }
    return { menuItem: item._id, name: item.name, variantName, price: priceFor(item, variantName), quantity };
  });
  const { subtotal, deliveryCharge, total } = calculateTotals(sumLines(orderLines), settings);

  const reserved = await reserveStock(orderLines);
  try {
    const order = await Order.create({
      orderNumber: await nextOrderNumber(),
      user: user.id,
      items: orderLines,
      subtotal,
      deliveryCharge,
      total,
      customer,
      paymentMethod,
      paymentStatus: "PENDING",
      status: "RECEIVED",
      statusHistory: [{ status: "RECEIVED", at: new Date() }],
    });
    await Cart.updateOne({ user: user.id }, { $set: { items: [] } });
    return serializeOrder(order.toObject());
  } catch (error) {
    await releaseStock(reserved); // never lose stock if saving the order fails
    throw error;
  }
}

export async function listOrdersForUser(userId) {
  await connectDB();
  const orders = await Order.find({ user: userId }).sort({ createdAt: -1 }).limit(50).lean();
  return orders.map(serializeOrder);
}

/** Owner or admin only. */
export async function getOrderForViewer(orderId, user) {
  await connectDB();
  const order = await Order.findById(orderId).lean();
  if (!order) throw new HttpError(404, "Order not found.");
  if (user.role !== "admin" && String(order.user) !== user.id) {
    throw new HttpError(403, "You can only view your own orders.");
  }
  return serializeOrder(order);
}

/** Same as getOrderForViewer, but shows the 404 page instead of throwing (for server pages). */
export async function getOrderForPage(orderId, user) {
  if (!objectId.safeParse(orderId).success) notFound();
  try {
    return await getOrderForViewer(orderId, user);
  } catch (error) {
    if (error instanceof HttpError) notFound();
    throw error;
  }
}

/** Customers may cancel only while the order is still RECEIVED. Stock is restored. */
export async function cancelOrderByCustomer(orderId, user) {
  await connectDB();
  const order = await Order.findById(orderId).lean();
  if (!order) throw new HttpError(404, "Order not found.");
  if (String(order.user) !== user.id) throw new HttpError(403, "You can only cancel your own orders.");

  // Conditional update: only succeeds if the status is STILL "RECEIVED" at this moment.
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: "RECEIVED" },
    { $set: { status: "CANCELLED" }, $push: { statusHistory: { status: "CANCELLED", at: new Date() } } },
    { returnDocument: "after" }
  ).lean();
  if (!updated) {
    throw new HttpError(
      409,
      order.status === "CANCELLED"
        ? "This order is already cancelled."
        : "The kitchen has already started on this order, so it can't be cancelled online. Please call us."
    );
  }
  await releaseStock(updated.items);
  return serializeOrder(updated);
}

/** RECEIVED → PREPARING → OUT_FOR_DELIVERY → DELIVERED, one step at a time; CANCELLED before delivery. */
export function canTransition(from, to) {
  if (to === "CANCELLED") return !FINAL_STATUSES.includes(from);
  const index = STATUS_FLOW.indexOf(from);
  return index !== -1 && STATUS_FLOW[index + 1] === to;
}

export async function changeOrderStatus(orderId, nextStatus) {
  await connectDB();
  const order = await Order.findById(orderId).lean();
  if (!order) throw new HttpError(404, "Order not found.");
  if (!canTransition(order.status, nextStatus)) {
    throw new HttpError(
      409,
      nextStatus === "CANCELLED"
        ? `This order is already ${STATUS_LABELS[order.status].toLowerCase()}, so it can't be cancelled.`
        : `An order that is "${STATUS_LABELS[order.status]}" can't move to "${STATUS_LABELS[nextStatus]}". Orders only move forward one step at a time.`
    );
  }

  const changes = { status: nextStatus };
  // Cash on delivery is collected when the rider hands over the food.
  if (nextStatus === "DELIVERED" && order.paymentMethod === "COD" && order.paymentStatus !== "PAID") {
    changes.paymentStatus = "PAID";
    changes.paidAt = new Date();
  }

  // Only update if nobody else changed the status in the meantime.
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    { $set: changes, $push: { statusHistory: { status: nextStatus, at: new Date() } } },
    { returnDocument: "after" }
  ).lean();
  if (!updated) throw new HttpError(409, "This order was just updated by someone else. Please refresh.");

  if (nextStatus === "CANCELLED") await releaseStock(updated.items);
  return serializeOrder(updated);
}

/** Simulated online payment for the order owner. */
export async function payForOrder(orderId, user) {
  await connectDB();
  const order = await Order.findById(orderId).lean();
  if (!order) throw new HttpError(404, "Order not found.");
  if (String(order.user) !== user.id) throw new HttpError(403, "You can only pay for your own orders.");
  if (order.paymentMethod !== "ONLINE") throw new HttpError(400, "This order is cash on delivery — there is nothing to pay online.");
  if (order.paymentStatus === "PAID") throw new HttpError(409, "This order is already paid.");
  if (order.status === "CANCELLED") throw new HttpError(409, "This order was cancelled, so it can't be paid.");

  const result = await paymentGateway.charge({ amount: order.total, orderNumber: order.orderNumber });
  if (!result.success) throw new HttpError(402, result.message || "Payment was declined. Please try again.");

  const updated = await Order.findOneAndUpdate(
    { _id: order._id, paymentStatus: "PENDING" },
    { $set: { paymentStatus: "PAID", paymentRef: result.transactionId, paidAt: new Date() } },
    { returnDocument: "after" }
  ).lean();
  if (!updated) throw new HttpError(409, "This order is already paid.");
  return serializeOrder(updated);
}

/** Text for the "Confirm on WhatsApp" button. */
export function buildOrderWhatsAppMessage(order, { restaurantName, trackingUrl }) {
  return [
    `Assalam-o-Alaikum ${restaurantName}!`,
    `I just placed order *${order.orderNumber}* on your website.`,
    "",
    "*Items*",
    ...order.items.map(
      (item) => `• ${item.quantity} × ${itemLabel(item.name, item.variantName)} — ${formatPrice(item.price * item.quantity)}`
    ),
    "",
    `Subtotal: ${formatPrice(order.subtotal)}`,
    `Delivery: ${order.deliveryCharge === 0 ? "Free" : formatPrice(order.deliveryCharge)}`,
    `*Total: ${formatPrice(order.total)}*`,
    `Payment: ${PAYMENT_LABELS[order.paymentMethod]}${order.paymentStatus === "PAID" ? " (paid)" : ""}`,
    "",
    `Name: ${order.customer.name}`,
    `Phone: ${order.customer.phone}`,
    `Address: ${order.customer.address}, ${order.customer.streetAddress}`,
    ...(trackingUrl ? [`Tracking: ${trackingUrl}`] : []),
    "",
    "Please confirm my order. JazakAllah!",
  ].join("\n");
}

/** Absolute URL of the site, for links inside WhatsApp messages. */
export async function getBaseUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL;
  const isLocalUrlInProduction = process.env.NODE_ENV === "production" && fromEnv?.includes("localhost");
  if (fromEnv && !isLocalUrlInProduction) return fromEnv.replace(/\/$/, "");

  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") || "https";
  return host ? `${protocol}://${host}` : "";
}
