// npm run seed
// Clears the database and fills it with realistic demo data:
// categories (incl. Pizza, Veggie Special, Extras), menu items with pizza sizes, deals, demo users, settings and 8 sample orders.
import "./load-env.js";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "../lib/db.js";
import { slugify } from "../lib/utils.js";
import { calculateTotals, sumLines } from "../lib/pricing.js";
import { STATUS_FLOW } from "../lib/constants.js";
import User from "../models/User.js";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import Settings from "../models/Settings.js";
import Counter from "../models/Counter.js";
import { CATEGORIES, MENU_ITEMS, USERS, SETTINGS, SAMPLE_ORDERS, DEMO_CART } from "./seed-data.js";

const MODELS = [User, Category, MenuItem, Cart, Order, Settings, Counter];
const MINUTE = 60 * 1000;

// Minutes after the order was placed at which each status was reached.
const STATUS_OFFSETS = { RECEIVED: 0, PREPARING: 4, OUT_FOR_DELIVERY: 22, DELIVERED: 48 };

function buildStatusHistory(finalStatus, createdAt) {
  if (finalStatus === "CANCELLED") {
    return [
      { status: "RECEIVED", at: createdAt },
      { status: "CANCELLED", at: new Date(createdAt.getTime() + 6 * MINUTE) },
    ];
  }
  const reached = STATUS_FLOW.slice(0, STATUS_FLOW.indexOf(finalStatus) + 1);
  return reached.map((status) => ({
    status,
    at: new Date(createdAt.getTime() + STATUS_OFFSETS[status] * MINUTE),
  }));
}

async function main() {
  await connectDB();
  console.log(`Connected to MongoDB (database: ${mongoose.connection.name})`);

  console.log("Clearing old data…");
  await Promise.all(MODELS.map((Model) => Model.deleteMany({})));
  // Make sure every unique index from the schemas exists before inserting.
  await Promise.all(MODELS.map((Model) => Model.syncIndexes()));

  const settings = await Settings.create(SETTINGS);
  console.log("✔ Settings");

  const users = {};
  for (const { key, password, ...data } of USERS) {
    const passwordHash = await bcrypt.hash(password, 10);
    users[key] = await User.create({ ...data, passwordHash });
  }
  console.log(`✔ ${USERS.length} users`);

  const categories = await Category.insertMany(
    CATEGORIES.map((category) => ({ ...category, slug: slugify(category.name) }))
  );
  const categoryByName = Object.fromEntries(categories.map((c) => [c.name, c]));
  console.log(`✔ ${categories.length} categories`);

  const items = await MenuItem.insertMany(
    MENU_ITEMS.map((item) => ({
      ...item,
      slug: slugify(item.name),
      category: categoryByName[item.category]._id,
    }))
  );
  const itemByName = Object.fromEntries(items.map((item) => [item.name, item]));
  console.log(`✔ ${items.length} menu items (${items.filter((i) => i.isDeal).length} deals)`);

  let sequence = 0;
  for (const sample of SAMPLE_ORDERS) {
    sequence += 1;
    const customer = users[sample.user];
    const lines = sample.items.map(([name, quantity]) => {
      const item = itemByName[name];
      if (!item) throw new Error(`Sample order uses an unknown menu item: ${name}`);
      return { menuItem: item._id, name: item.name, price: item.price, quantity };
    });
    const { subtotal, deliveryCharge, total } = calculateTotals(sumLines(lines), settings);
    const createdAt = new Date(Date.now() - sample.minutesAgo * MINUTE);
    const statusHistory = buildStatusHistory(sample.status, createdAt);
    const isPaid =
      sample.paymentMethod === "ONLINE" ? sample.status !== "CANCELLED" : sample.status === "DELIVERED";

    await Order.create({
      orderNumber: `CG-${1000 + sequence}`,
      user: customer._id,
      items: lines,
      subtotal,
      deliveryCharge,
      total,
      customer: {
        name: customer.name,
        phone: customer.phone,
        altPhone: "",
        address: sample.address,
        streetAddress: sample.streetAddress,
        notes: sample.notes,
      },
      paymentMethod: sample.paymentMethod,
      paymentStatus: isPaid ? "PAID" : "PENDING",
      paymentRef: isPaid && sample.paymentMethod === "ONLINE" ? `DEMO-SEED-${sequence}` : "",
      paidAt: isPaid ? statusHistory[statusHistory.length - 1].at : null,
      status: sample.status,
      statusHistory,
      createdAt,
      updatedAt: statusHistory[statusHistory.length - 1].at,
    });
  }
  // The next real order continues from here (CG-1009, CG-1010, ...).
  await Counter.create({ _id: "order", seq: sequence });
  console.log(`✔ ${sequence} sample orders (CG-1001 … CG-${1000 + sequence})`);

  await Cart.create({
    user: users.customer._id,
    items: DEMO_CART.map(([name, quantity]) => ({ menuItem: itemByName[name]._id, quantity })),
  });
  console.log("✔ Demo cart for customer@test.pk");

  console.log("\nDone! Demo accounts:");
  console.log("  Admin:    admin@chaiandgrill.pk / Admin@123");
  console.log("  Customer: customer@test.pk / Customer@123");
}

main()
  .catch((error) => {
    console.error("\nSeeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
