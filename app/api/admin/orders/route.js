import { handleError, ok, readQuery } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { serializeOrder } from "@/lib/orders";
import { adminOrdersQuerySchema } from "@/lib/validators";
import Order from "@/models/Order";

// GET /api/admin/orders?status=RECEIVED&limit=100 — newest first (admin only).
export async function GET(request) {
  try {
    await requireAdmin();
    const { status, limit } = adminOrdersQuerySchema.parse(readQuery(request));
    await connectDB();
    const orders = await Order.find(status ? { status } : {})
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    return ok({ orders: orders.map(serializeOrder) });
  } catch (error) {
    return handleError(error);
  }
}
