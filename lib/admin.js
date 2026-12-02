import { connectDB } from "@/lib/db";
import { serializeCategory } from "@/lib/menu";
import Category from "@/models/Category";
import MenuItem from "@/models/MenuItem";
import User from "@/models/User";

// Admin-only queries shared by the admin pages and /api/admin routes.

/** Categories in tab order, each with the number of menu items it contains. */
export async function getCategoriesWithCounts() {
  await connectDB();
  const [categories, counts] = await Promise.all([
    Category.find().sort({ sortOrder: 1, name: 1 }).lean(),
    MenuItem.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
  ]);
  const countById = new Map(counts.map((entry) => [String(entry._id), entry.count]));
  return categories.map((category) => ({
    ...serializeCategory(category),
    itemCount: countById.get(String(category._id)) || 0,
  }));
}

/** Every user with how many orders they placed and how much they spent (cancelled orders excluded). */
export async function getUsersWithOrderCounts() {
  await connectDB();
  const users = await User.aggregate([
    {
      $lookup: {
        from: "orders",
        localField: "_id",
        foreignField: "user",
        as: "orders",
        pipeline: [{ $project: { total: 1, status: 1, createdAt: 1 } }],
      },
    },
    {
      $project: {
        name: 1,
        email: 1,
        phone: 1,
        role: 1,
        createdAt: 1,
        orderCount: { $size: "$orders" },
        totalSpent: {
          $sum: {
            $map: {
              input: { $filter: { input: "$orders", cond: { $ne: ["$$this.status", "CANCELLED"] } } },
              in: "$$this.total",
            },
          },
        },
        lastOrderAt: { $max: "$orders.createdAt" },
      },
    },
    { $sort: { orderCount: -1, createdAt: -1 } },
  ]);

  return users.map((user) => ({
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: new Date(user.createdAt).toISOString(),
    orderCount: user.orderCount,
    totalSpent: user.totalSpent,
    lastOrderAt: user.lastOrderAt ? new Date(user.lastOrderAt).toISOString() : null,
  }));
}
