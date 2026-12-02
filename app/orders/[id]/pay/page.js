import { redirect } from "next/navigation";
import PaymentPanel from "@/components/PaymentPanel";
import { requireUser } from "@/lib/auth";
import { getOrderForPage } from "@/lib/orders";

export const metadata = { title: "Payment" };

export default async function PayPage({ params }) {
  const { id } = await params;
  const user = await requireUser({ redirectTo: `/orders/${id}/pay` });
  const order = await getOrderForPage(id, user);

  if (order.status === "CANCELLED") redirect(`/orders/${order.id}`);
  if (order.paymentMethod !== "ONLINE" || order.paymentStatus === "PAID") redirect(`/orders/${order.id}/success`);

  return (
    <main id="main" className="container-page py-8 sm:py-12">
      <h1 className="text-center font-display text-4xl font-semibold text-chai-950">Complete your payment</h1>
      <p className="mt-2 text-center text-chai-600">Order {order.orderNumber} is reserved for you.</p>
      <div className="mt-8">
        <PaymentPanel order={order} />
      </div>
    </main>
  );
}
