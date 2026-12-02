import Link from "next/link";
import CheckoutForm from "@/components/CheckoutForm";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import Order from "@/models/Order";
import { ArrowLeftIcon } from "@/components/icons";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requireUser({ redirectTo: "/checkout" });
  await connectDB();
  const [settings, lastOrder] = await Promise.all([
    getSettings(),
    Order.findOne({ user: user.id }).sort({ createdAt: -1 }).select("customer").lean(),
  ]);

  // Name and phone come from the account; the address is remembered from the last order.
  const defaults = {
    name: user.name,
    phone: user.phone,
    altPhone: lastOrder?.customer?.altPhone || "",
    address: lastOrder?.customer?.address || "",
    streetAddress: lastOrder?.customer?.streetAddress || "",
    notes: "",
  };

  return (
    <main id="main" className="container-page py-8 sm:py-12">
      <Link href="/cart" className="inline-flex items-center gap-1.5 text-sm font-semibold text-chai-600 hover:text-chai-900">
        <ArrowLeftIcon className="h-4 w-4" /> Back to cart
      </Link>
      <h1 className="mt-3 font-display text-4xl font-semibold text-chai-950">Checkout</h1>
      <p className="mt-2 text-chai-600">Tell us where to bring your food and how you&apos;d like to pay.</p>
      <div className="mt-8">
        <CheckoutForm
          defaults={defaults}
          isOpen={settings.isOpen}
          openingHours={settings.openingHours}
          rememberedAddress={Boolean(lastOrder)}
        />
      </div>
    </main>
  );
}
