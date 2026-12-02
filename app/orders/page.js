import MyOrdersList from "@/components/MyOrdersList";
import { requireUser } from "@/lib/auth";
import { listOrdersForUser } from "@/lib/orders";

export const metadata = { title: "My orders" };

export default async function MyOrdersPage() {
  const user = await requireUser({ redirectTo: "/orders" });
  const orders = await listOrdersForUser(user.id);

  return (
    <main id="main" className="container-page py-8 sm:py-12">
      <p className="eyebrow">Order history</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chai-950">My orders</h1>
      <p className="mt-2 text-chai-600">Track live orders, reorder your favourites or cancel before the kitchen starts.</p>
      <div className="mt-8">
        <MyOrdersList initialOrders={orders} />
      </div>
    </main>
  );
}
