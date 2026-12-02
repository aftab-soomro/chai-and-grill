import Link from "next/link";
import OrderTracker from "@/components/OrderTracker";
import { requireUser } from "@/lib/auth";
import { getOrderForPage } from "@/lib/orders";
import { getSettings } from "@/lib/settings";
import { ArrowLeftIcon } from "@/components/icons";

export const metadata = { title: "Track order" };

export default async function TrackOrderPage({ params }) {
  const { id } = await params;
  const user = await requireUser({ redirectTo: `/orders/${id}` });
  const [order, settings] = await Promise.all([getOrderForPage(id, user), getSettings()]);
  const isOwner = order.userId === user.id;

  return (
    <main id="main" className="container-page py-8 sm:py-12">
      <Link
        href={isOwner ? "/orders" : "/admin/orders"}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-chai-600 hover:text-chai-900"
      >
        <ArrowLeftIcon className="h-4 w-4" /> {isOwner ? "My orders" : "Orders board"}
      </Link>
      <div className="mt-4">
        <OrderTracker initialOrder={order} isOwner={isOwner} restaurantPhone={settings.phone} />
      </div>
    </main>
  );
}
