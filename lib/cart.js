import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { HttpError } from "@/lib/api";
import { calculateTotals, sumLines } from "@/lib/pricing";
import { getSettings } from "@/lib/settings";
import { MAX_QTY_PER_ITEM } from "@/lib/constants";
import Cart from "@/models/Cart";
import MenuItem from "@/models/MenuItem";

// Database-backed cart. The cart only stores { menuItem, quantity };
// names and prices are always read fresh from the menu.

function lineProblem(item, quantity) {
  if (!item.isAvailable) return "Currently unavailable — please remove it.";
  if (item.stock === 0) return "Sold out — please remove it.";
  if (item.stock !== null && item.stock !== undefined && item.stock < quantity) {
    return `Only ${item.stock} left — please reduce the quantity.`;
  }
  return null;
}

function assertCanHave(item, quantity) {
  if (!item.isAvailable) throw new HttpError(409, `${item.name} is currently unavailable.`);
  if (quantity > MAX_QTY_PER_ITEM) {
    throw new HttpError(400, `You can order up to ${MAX_QTY_PER_ITEM} of each item.`);
  }
  if (item.stock !== null && item.stock !== undefined && quantity > item.stock) {
    throw new HttpError(
      409,
      item.stock === 0 ? `${item.name} is sold out.` : `Only ${item.stock} × ${item.name} left in stock.`
    );
  }
}

async function findMenuItem(menuItemId) {
  const item = await MenuItem.findById(menuItemId).select("name isAvailable stock").lean();
  if (!item) throw new HttpError(404, "That item is no longer on the menu.");
  return item;
}

/** The full cart as the browser sees it: lines, live prices, totals and any problems. */
export async function getCartView(userId) {
  await connectDB();
  const [cart, settings] = await Promise.all([
    Cart.findOne({ user: userId })
      .populate("items.menuItem", "name price image isAvailable stock isDeal")
      .lean(),
    getSettings(),
  ]);

  const rawLines = cart?.items || [];
  // An item deleted from the menu populates as null — drop it from the saved cart.
  const validLines = rawLines.filter((line) => line.menuItem);
  if (cart && validLines.length !== rawLines.length) {
    await Cart.updateOne(
      { _id: cart._id },
      { $set: { items: validLines.map((line) => ({ menuItem: line.menuItem._id, quantity: line.quantity })) } }
    );
  }

  const items = validLines.map(({ menuItem: item, quantity }) => ({
    menuItemId: String(item._id),
    name: item.name,
    price: item.price,
    image: item.image || "",
    isDeal: item.isDeal,
    isAvailable: item.isAvailable,
    stock: item.stock ?? null,
    quantity,
    lineTotal: item.price * quantity,
    problem: lineProblem(item, quantity),
  }));

  const totals = calculateTotals(sumLines(items), settings);
  return {
    items,
    itemCount: items.reduce((count, line) => count + line.quantity, 0),
    ...totals,
    freeDeliveryAbove: settings.freeDeliveryAbove,
    standardDeliveryCharge: settings.deliveryCharge,
    isOpen: settings.isOpen,
    hasProblems: items.some((line) => line.problem),
  };
}

/** Adds `quantity` of an item (or increases it if it's already in the cart). */
export async function addToCart(userId, menuItemId, quantity) {
  await connectDB();
  const item = await findMenuItem(menuItemId);
  const cart = await Cart.findOne({ user: userId }).lean();
  const existing = cart?.items.find((line) => String(line.menuItem) === String(item._id));
  const newQuantity = (existing?.quantity || 0) + quantity;
  assertCanHave(item, newQuantity);

  if (existing) {
    await Cart.updateOne(
      { user: userId, "items.menuItem": item._id },
      { $set: { "items.$.quantity": newQuantity } }
    );
  } else {
    // upsert creates the cart the first time this user adds something.
    await Cart.updateOne(
      { user: userId },
      { $push: { items: { menuItem: item._id, quantity: newQuantity } } },
      { upsert: true }
    );
  }
  return getCartView(userId);
}

/** Sets the exact quantity of an item already in the cart. */
export async function setCartQuantity(userId, menuItemId, quantity) {
  await connectDB();
  const item = await findMenuItem(menuItemId);
  const cart = await Cart.findOne({ user: userId }).lean();
  const existing = cart?.items.find((line) => String(line.menuItem) === String(item._id));
  if (!existing) throw new HttpError(404, `${item.name} isn't in your cart.`);

  // Lowering the quantity is always allowed; raising it is checked against stock.
  if (quantity > existing.quantity) assertCanHave(item, quantity);

  await Cart.updateOne({ user: userId, "items.menuItem": item._id }, { $set: { "items.$.quantity": quantity } });
  return getCartView(userId);
}

export async function removeFromCart(userId, menuItemId) {
  await connectDB();
  await Cart.updateOne(
    { user: userId },
    { $pull: { items: { menuItem: new mongoose.Types.ObjectId(menuItemId) } } }
  );
  return getCartView(userId);
}

export async function clearCart(userId) {
  await connectDB();
  await Cart.updateOne({ user: userId }, { $set: { items: [] } });
  return getCartView(userId);
}
