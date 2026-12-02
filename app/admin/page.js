import Link from "next/link";
import RefreshButton from "@/components/admin/RefreshButton";
import CountUp from "@/components/fx/CountUp";
import Reveal from "@/components/fx/Reveal";
import StatusBadge, { PaymentBadge } from "@/components/StatusBadge";
import { getDashboardStats } from "@/lib/stats";
import { STATUS_LABELS } from "@/lib/constants";
import { formatDateTime, formatPrice } from "@/lib/utils";
import { ArrowRightIcon, BellIcon, CashIcon, FlameIcon, ReceiptIcon } from "@/components/icons";

export const metadata = { title: "Dashboard" };

function StatCard({ icon: Icon, label, value, note, accent }) {
  return (
    <div className="card group relative overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div aria-hidden="true" className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-grill-400/20 blur-2xl transition duration-500 group-hover:scale-150" />
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-chai-600">{label}</p>
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${accent}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-semibold text-chai-950">{value}</p>
      {note && <p className="mt-1 text-xs text-chai-500">{note}</p>}
    </div>
  );
}

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();
  const maxQuantity = Math.max(1, ...stats.topItems.map((item) => item.quantity));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold text-chai-950">Dashboard</h1>
        <div className="flex gap-2">
          <RefreshButton />
          <Link href="/admin/orders" className="btn btn-primary btn-sm">
            Open orders board <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={ReceiptIcon}
          label="Today's orders"
          value={<CountUp value={stats.todayOrders} />}
          note={stats.todayCancelled ? `${stats.todayCancelled} cancelled` : "Since midnight (PKT)"}
          accent="bg-sky-100 text-sky-800"
        />
        <StatCard
          icon={CashIcon}
          label="Today's revenue"
          value={<CountUp value={stats.todayRevenue} format="price" />}
          note="Excludes cancelled orders"
          accent="bg-emerald-100 text-emerald-800"
        />
        <StatCard
          icon={BellIcon}
          label="Pending orders"
          value={<CountUp value={stats.pendingOrders} />}
          note={Object.entries(stats.pendingByStatus)
            .map(([status, count]) => `${count} ${STATUS_LABELS[status].toLowerCase()}`)
            .join(" · ")}
          accent="bg-grill-100 text-grill-800"
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
        <section className="card p-6" aria-labelledby="top-items-title">
          <h2 id="top-items-title" className="flex items-center gap-2 text-lg font-bold">
            <FlameIcon className="h-5 w-5 text-grill-700" /> Top 5 selling items
          </h2>
          {stats.topItems.length === 0 ? (
            <p className="mt-4 text-sm text-chai-500">No sales yet.</p>
          ) : (
            <ol className="mt-5 space-y-4">
              {stats.topItems.map((item, index) => (
                <li key={item.name}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-semibold text-chai-900">
                      {index + 1}. {item.name}
                    </span>
                    <span className="shrink-0 text-chai-600">{item.quantity} sold</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-cream-200" aria-hidden="true">
                    <Reveal
                      delay={index * 120}
                      className="h-full origin-left rounded-full bg-linear-to-r from-grill-400 to-grill-500"
                      style={{ width: `${Math.round((item.quantity / maxQuantity) * 100)}%` }}
                    >
                      {null}
                    </Reveal>
                  </div>
                  <p className="mt-1 text-xs text-chai-500">{formatPrice(item.revenue)} in sales</p>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="card overflow-hidden" aria-labelledby="recent-title">
          <div className="flex items-center justify-between gap-3 p-6 pb-4">
            <h2 id="recent-title" className="text-lg font-bold">Last 10 orders</h2>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="px-6 pb-6 text-sm text-chai-500">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-y border-chai-100 bg-cream-50 text-xs tracking-wide text-chai-500 uppercase">
                  <tr>
                    <th scope="col" className="px-6 py-3 font-semibold">Order</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Customer</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Total</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Payment</th>
                    <th scope="col" className="px-6 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-chai-100">
                  {stats.recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-cream-50">
                      <td className="px-6 py-3">
                        <Link href={`/orders/${order.id}`} className="font-bold text-grill-700 hover:underline">
                          {order.orderNumber}
                        </Link>
                        <p className="text-xs text-chai-500">{formatDateTime(order.createdAt)}</p>
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-semibold">{order.customer.name}</p>
                        <p className="text-xs text-chai-500">{order.customer.phone}</p>
                      </td>
                      <td className="px-3 py-3 font-semibold">{formatPrice(order.total)}</td>
                      <td className="px-3 py-3"><PaymentBadge method={order.paymentMethod} status={order.paymentStatus} /></td>
                      <td className="px-6 py-3"><StatusBadge status={order.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
