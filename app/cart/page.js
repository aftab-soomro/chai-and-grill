import CartView from "@/components/CartView";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Your cart" };

export default async function CartPage() {
  await requireUser({ redirectTo: "/cart" });

  return (
    <main id="main" className="container-page py-8 sm:py-12">
      <p className="eyebrow">Almost there</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chai-950">Your cart</h1>
      <div className="mt-8">
        <CartView />
      </div>
    </main>
  );
}
