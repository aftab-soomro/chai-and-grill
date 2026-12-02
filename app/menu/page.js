import MenuBrowser from "@/components/MenuBrowser";
import OpenBadge from "@/components/OpenBadge";
import { getCategories, getMenuItems } from "@/lib/menu";
import { getSettings } from "@/lib/settings";
import { menuQuerySchema } from "@/lib/validators";

export const metadata = { title: "Menu" };

export default async function MenuPage({ searchParams }) {
  const params = await searchParams;
  const parsed = menuQuerySchema.safeParse({ category: params.category, q: params.q });
  const { category = "", q = "" } = parsed.success ? parsed.data : {};

  const [categories, items, settings] = await Promise.all([
    getCategories(),
    getMenuItems({ category: category || undefined, q: q || undefined }),
    getSettings(),
  ]);

  return (
    <main id="main" className="container-page pt-8 pb-12 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Made fresh to order</p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-chai-950 sm:text-5xl">Our menu</h1>
        </div>
        <OpenBadge isOpen={settings.isOpen} hours={settings.openingHours} />
      </div>
      {!settings.isOpen && (
        <p className="mt-4 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-800">
          We&apos;re closed right now. You can still build your cart; checkout opens when we do.
        </p>
      )}
      <div className="mt-6">
        <MenuBrowser categories={categories} initialItems={items} initialCategory={category} initialQuery={q} />
      </div>
    </main>
  );
}
