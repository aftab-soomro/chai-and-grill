import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { HttpError } from "@/lib/api";
import { calculateTotals, sumLines } from "@/lib/pricing";
import { getSettings } from "@/lib/settings";
import { MAX_QTY_PER_ITEM } from "@/lib/constants";
import { itemLabel } from "@/lib/utils";
import Cart from "@/models/Cart";
import MenuItem from "@/models/MenuItem";

// Database-backed cart. Each line stores { menuItem, variantName, quantity };
// names and prices are always read fresh from the menu.
// A line is identified by item + size, so "Chicken Tikka (Small)" and
// "Chicken Tikka (Large)" are two separate lines.

/**
 * The price of one item in the chosen size, read from the database document.
 * Items without sizes must have variantName "". Items with sizes must name an existing size.
 */
export function priceFor(item, variantName) {
  const variants = item.variants || [];
  if (variants.length === 0) {
    if (variantName) throw new HttpError(400, `${item.name} doesn't come in different sizes.`);
    return item.price;
  }
  if (!variantName) throw new HttpError(400, `Please choose a size for ${item.name}.`);
  const variant = variants.find((entry) => entry.name === variantName);
  if (!variant) throw new HttpError(409, `${item.name} is no longer available in ${variantName}.`);
  return variant.price;
}

// Query for a line's size. Lines saved before sizes existed have no variantName field at all,
// so "no size" matches both "" and a missing field.
const variantMatch = (variantName) => (variantName ? variantName : { $in: ["", null] });

const sameLine = (line, menuItemId, variantName) =>
  String(line.menuItem) === String(menuItemId) && (line.variantName || "") === variantName;

/** Total quantity of one menu item across ALL its sizes (stock is counted per item). */
function quantityOfItem(lines, menuItemId, { except } = {}) {
  return lines
    .filter((line) => String(line.menuItem) === String(menuItemId) && (line.variantName || "") !== except)
    .reduce((sum, line) => sum + line.quantity, 0);
}

function lineProblem(item, totalForItem) {
  if (!item.isAvailable) return "Currently unavailable — please remove it.";
  if (item.stock === 0) return "Sold out — please remove it.";
  if (item.stock !== null && item.stock !== undefined && item.stock < totalForItem) {
    return `Only ${item.stock} left — please reduce the quantity.`;
  }
  return null;
}

/** Throws if `quantity` of this line (plus `otherSizes` of the same item) can't be ordered. */
function assertCanHave(item, quantity, otherSizes = 0) {
  if (!item.isAvailable) throw new HttpError(409, `${item.name} is currently unavailable.`);
  if (quantity > MAX_QTY_PER_ITEM) {
    throw new HttpError(400, `You can order up to ${MAX_QTY_PER_ITEM} of each item.`);
  }
  if (item.stock !== null && item.stock !== undefined && quantity + otherSizes > item.stock) {
    throw new HttpError(
      409,
      item.stock === 0 ? `${item.name} is sold out.` : `Only ${item.stock} × ${item.name} left in stock.`
    );
  }
}

async function findMenuItem(menuItemId) {
  const item = await MenuItem.findById(menuItemId).select("name price isAvailable stock variants").lean();
  if (!item) throw new HttpError(404, "That item is no longer on the menu.");
  return item;
}

/** The full cart as the browser sees it: lines, live prices, totals and any problems. */
export async function getCartView(userId) {
  await connectDB();
  const [cart, settings] = await Promise.all([
    Cart.findOne({ user: userId })
      .populate("items.menuItem", "name price image isAvailable stock isDeal variants")
      .lean(),
    getSettings(),
  ]);

  const rawLines = cart?.items || [];
  // An item deleted from the menu populates as null — drop it from the saved cart.
  const validLines = rawLines.filter((line) => line.menuItem);
  if (cart && validLines.length !== rawLines.length) {
    await Cart.updateOne(
      { _id: cart._id },
      {
        $set: {
          items: validLines.map((line) => ({
            menuItem: line.menuItem._id,
            variantName: line.variantName || "",
            quantity: line.quantity,
          })),
        },
      }
    );
  }

  const plainLines = validLines.map((line) => ({ ...line, menuItem: line.menuItem._id }));
  const items = validLines.map(({ menuItem: item, variantName = "", quantity }) => {
    let price = item.price;
    let sizeProblem = null;
    try {
      price = priceFor(item, variantName);
    } catch (error) {
      sizeProblem = `${error.message} Please remove it.`;
    }
    return {
      key: `${item._id}:${variantName}`,
      menuItemId: String(item._id),
      variantName,
      name: item.name,
      price,
      image: item.image || "",
      isDeal: item.isDeal,
      isAvailable: item.isAvailable,
      stock: item.stock ?? null,
      quantity,
      lineTotal: price * quantity,
      problem: sizeProblem || lineProblem(item, quantityOfItem(plainLines, item._id)),
    };
  });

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

/** Adds `quantity` of an item in a size (or increases that line if it's already in the cart). */
export async function addToCart(userId, menuItemId, variantName, quantity) {
  await connectDB();
  const item = await findMenuItem(menuItemId);
  priceFor(item, variantName); // validates the size

  const cart = await Cart.findOne({ user: userId }).lean();
  const lines = cart?.items || [];
  const existing = lines.find((line) => sameLine(line, item._id, variantName));
  const newQuantity = (existing?.quantity || 0) + quantity;
  assertCanHave(item, newQuantity, quantityOfItem(lines, item._id, { except: variantName }));

  if (existing) {
    await Cart.updateOne(
      { user: userId, items: { $elemMatch: { menuItem: item._id, variantName: variantMatch(variantName) } } },
      { $set: { "items.$.quantity": newQuantity } }
    );
  } else {
    // upsert creates the cart the first time this user adds something.
    await Cart.updateOne(
      { user: userId },
      { $push: { items: { menuItem: item._id, variantName, quantity: newQuantity } } },
      { upsert: true }
    );
  }
  return getCartView(userId);
}

/** Sets the exact quantity of a line already in the cart. */
export async function setCartQuantity(userId, menuItemId, variantName, quantity) {
  await connectDB();
  const item = await findMenuItem(menuItemId);
  const cart = await Cart.findOne({ user: userId }).lean();
  const lines = cart?.items || [];
  const existing = lines.find((line) => sameLine(line, item._id, variantName));
  if (!existing) throw new HttpError(404, `${itemLabel(item.name, variantName)} isn't in your cart.`);

  // Lowering the quantity is always allowed; raising it is checked against stock.
  if (quantity > existing.quantity) {
    assertCanHave(item, quantity, quantityOfItem(lines, item._id, { except: variantName }));
  }

  await Cart.updateOne(
    { user: userId, items: { $elemMatch: { menuItem: item._id, variantName: variantMatch(variantName) } } },
    { $set: { "items.$.quantity": quantity } }
  );
  return getCartView(userId);
}

export async function removeFromCart(userId, menuItemId, variantName) {
  await connectDB();
  await Cart.updateOne(
    { user: userId },
    { $pull: { items: { menuItem: new mongoose.Types.ObjectId(menuItemId), variantName: variantMatch(variantName) } } }
  );
  return getCartView(userId);
}

export async function clearCart(userId) {
  await connectDB();
  await Cart.updateOne({ user: userId }, { $set: { items: [] } });
  return getCartView(userId);
}

/**
 * "Reorder": copies the lines of a past order (same sizes) into the cart, keeping what's there.
 * Lines that are deleted, unavailable, sold out or whose size no longer exists are skipped.
 */
export async function reorderToCart(userId, orderLines) {
  await connectDB();
  const ids = orderLines.map((line) => line.menuItemId).filter(Boolean);
  const menuItems = await MenuItem.find({ _id: { $in: ids } }).select("name price isAvailable stock variants").lean();
  const byId = new Map(menuItems.map((item) => [String(item._id), item]));

  const cart = await Cart.findOne({ user: userId }).lean();
  const lines = (cart?.items || []).map((line) => ({
    menuItem: String(line.menuItem),
    variantName: line.variantName || "",
    quantity: line.quantity,
  }));

  const added = [];
  const skipped = [];
  for (const orderLine of orderLines) {
    const label = itemLabel(orderLine.name, orderLine.variantName);
    const item = orderLine.menuItemId ? byId.get(orderLine.menuItemId) : null;
    const variantName = orderLine.variantName || "";
    let sizeOk = Boolean(item);
    if (item) {
      try {
        priceFor(item, variantName);
      } catch {
        sizeOk = false;
      }
    }
    if (!item || !sizeOk || !item.isAvailable || item.stock === 0) {
      skipped.push(label);
      continue;
    }

    let line = lines.find((entry) => sameLine(entry, orderLine.menuItemId, variantName));
    const current = line?.quantity || 0;
    let wanted = Math.min(current + orderLine.quantity, MAX_QTY_PER_ITEM);
    if (item.stock !== null) {
      const otherSizes = quantityOfItem(lines, orderLine.menuItemId, { except: variantName });
      wanted = Math.min(wanted, item.stock - otherSizes);
    }
    if (wanted <= current) {
      skipped.push(label);
      continue;
    }
    if (!line) {
      line = { menuItem: orderLine.menuItemId, variantName, quantity: 0 };
      lines.push(line);
    }
    line.quantity = wanted;
    added.push(label);
  }

  if (added.length > 0) {
    await Cart.updateOne({ user: userId }, { $set: { items: lines } }, { upsert: true });
  }
  return { cart: await getCartView(userId), added, skipped };
}
