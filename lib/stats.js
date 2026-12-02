import { connectDB } from "@/lib/db";
import { ACTIVE_STATUSES } from "@/lib/constants";
import { serializeOrder } from "@/lib/orders";
import { itemLabel, startOfTodayPKT } from "@/lib/utils";
import Order from "@/models/Order";

// Numbers for the admin dashboard. "Today" means since midnight Pakistan time.
export async function getDashboardStats() {
  await connectDB();
  const todayStart = startOfTodayPKT();

  const [todayTotals, pendingByStatus, topItems, recentOrders] = await Promise.all([
    Order.aggregate([
      { $match: { createdAt: { $gte: todayStart } } },
      {
        $group: {
          _id: null,
          orders: { $sum: 1 },
          // Cancelled orders don't count as revenue.
          revenue: { $sum: { $cond: [{ $ne: ["$status", "CANCELLED"] }, "$total", 0] } },
          cancelled: { $sum: { $cond: [{ $eq: ["$status", "CANCELLED"] }, 1, 0] } },
        },
      },
    ]),
    Order.aggregate([
      { $match: { status: { $in: ACTIVE_STATUSES } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: { status: { $ne: "CANCELLED" } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: { name: "$items.name", variant: "$items.variantName" },
          quantity: { $sum: "$items.quantity" },
          revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
        },
      },
      { $sort: { quantity: -1, revenue: -1 } },
      { $limit: 5 },
    ]),
    Order.find().sort({ createdAt: -1 }).limit(10).lean(),
  ]);

  const today = todayTotals[0] || { orders: 0, revenue: 0, cancelled: 0 };
  const pending = Object.fromEntries(pendingByStatus.map((entry) => [entry._id, entry.count]));

  return {
    todayOrders: today.orders,
    todayRevenue: today.revenue,
    todayCancelled: today.cancelled,
    pendingOrders: ACTIVE_STATUSES.reduce((sum, status) => sum + (pending[status] || 0), 0),
    pendingByStatus: Object.fromEntries(ACTIVE_STATUSES.map((status) => [status, pending[status] || 0])),
    topItems: topItems.map((item) => ({
      name: itemLabel(item._id.name, item._id.variant),
      quantity: item.quantity,
      revenue: item.revenue,
    })),
    recentOrders: recentOrders.map(serializeOrder),
  };
}
