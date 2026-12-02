import Image from "next/image";
import Link from "next/link";
import MenuItemCard from "@/components/MenuItemCard";
import OpenBadge from "@/components/OpenBadge";
import { getMenuItems } from "@/lib/menu";
import { getSettings } from "@/lib/settings";
import { formatPrice } from "@/lib/utils";
import { ArrowRightIcon, BagIcon, BikeIcon, CashIcon, FlameIcon, MapPinIcon, PotIcon } from "@/components/icons";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=1400&q=80";

const STEPS = [
  { icon: BagIcon, title: "Pick your favourites", text: "Browse chai, BBQ, karahi and deals. Prices are live from our kitchen." },
  { icon: CashIcon, title: "Checkout in seconds", text: "Pay cash on delivery or online. Totals and delivery are calculated for you." },
  { icon: PotIcon, title: "We fire up the grill", text: "The kitchen gets your order instantly — no waiting for a WhatsApp reply." },
  { icon: BikeIcon, title: "Track it to your door", text: "Follow every step live, from the coals to your doorstep." },
];

export default async function HomePage() {
  const [settings, deals, popular] = await Promise.all([
    getSettings(),
    getMenuItems({ isDeal: true }),
    getMenuItems({ isPopular: true, isDeal: false, limit: 8 }),
  ]);

  return (
    <main id="main">
      {!settings.isOpen && (
        <div className="bg-red-700 text-center text-sm font-semibold text-white">
          <p className="container-page py-2.5">
            We&apos;re closed right now, so online ordering is paused. Browse the menu — we open: {settings.openingHours}.
          </p>
        </div>
      )}

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute -top-48 -right-40 h-[520px] w-[520px] rounded-full bg-grill-200/60 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-40 h-[420px] w-[420px] rounded-full bg-cream-300/70 blur-3xl" />
        <div className="relative container-page grid items-center gap-12 py-10 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div className="animate-fade-up">
            <OpenBadge isOpen={settings.isOpen} hours={settings.openingHours} />
            <h1 className="mt-5 font-display text-4xl leading-[1.05] font-semibold tracking-tight text-chai-950 sm:text-5xl lg:text-6xl">
              Kadak chai &amp; smoky BBQ, <span className="text-grill-600">delivered hot.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-chai-700">
              Your dhaba favourites, ordered in under a minute. Pick your food, pay cash or online, and watch
              your order travel from our coals to your door, live.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/menu" className="btn btn-primary btn-lg">
                Order now <ArrowRightIcon className="h-5 w-5" />
              </Link>
              <Link href="#deals" className="btn btn-outline btn-lg">
                Today&apos;s deals
              </Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-chai-200/70 pt-6">
              <div>
                <dt className="text-xs font-medium text-chai-500">Delivery</dt>
                <dd className="mt-1 font-bold text-chai-900">{formatPrice(settings.deliveryCharge)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-chai-500">Free delivery over</dt>
                <dd className="mt-1 font-bold text-chai-900">{formatPrice(settings.freeDeliveryAbove)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-chai-500">Pay with</dt>
                <dd className="mt-1 font-bold text-chai-900">Cash or online</dd>
              </div>
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-xl animate-fade-up lg:max-w-none">
            <div className="relative aspect-[4/3.3] overflow-hidden rounded-[2.5rem] shadow-lift ring-8 ring-white/70">
              <Image
                src={HERO_IMAGE}
                alt="Chicken tikka skewers sizzling over a charcoal grill"
                fill
                priority
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 left-3 flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 shadow-lift sm:-left-6">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-grill-100 text-grill-700">
                <FlameIcon className="h-6 w-6" />
              </span>
              <span>
                <span className="block text-sm font-bold text-chai-900">Fresh off the coals</span>
                <span className="block text-xs text-chai-600">Grilled to order, never reheated</span>
              </span>
            </div>
            <div className="absolute -top-4 right-3 rounded-2xl bg-chai-900 px-4 py-3 text-cream-50 shadow-lift sm:-right-4">
              <span className="block text-xs text-cream-300">Live tracking</span>
              <span className="flex items-center gap-1.5 text-sm font-bold">
                <MapPinIcon className="h-4 w-4 text-grill-400" /> Grill → your door
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Today's deals */}
      <section id="deals" aria-labelledby="deals-title" className="scroll-mt-24 py-14">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Save more</p>
              <h2 id="deals-title" className="mt-2 font-display text-3xl font-semibold text-chai-950 sm:text-4xl">
                Today&apos;s Deals
              </h2>
            </div>
            <Link href="/menu?category=deals" className="btn btn-outline btn-sm">
              All deals <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
          {deals.length === 0 ? (
            <p className="mt-8 rounded-3xl bg-white p-8 text-center text-chai-600">No deals today — check back tomorrow!</p>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {deals.map((item, index) => (
                <MenuItemCard key={item.id} item={item} priority={index < 2} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Popular items */}
      <section aria-labelledby="popular-title" className="bg-white/60 py-14">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Most ordered</p>
              <h2 id="popular-title" className="mt-2 font-display text-3xl font-semibold text-chai-950 sm:text-4xl">
                Popular items
              </h2>
            </div>
            <Link href="/menu" className="btn btn-outline btn-sm">
              Full menu <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map((item) => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-title" className="py-16">
        <div className="container-page">
          <div className="text-center">
            <p className="eyebrow">How it works</p>
            <h2 id="how-title" className="mt-2 font-display text-3xl font-semibold text-chai-950 sm:text-4xl">
              From our grill to your door in four steps
            </h2>
          </div>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="card relative p-6">
                <span className="absolute top-5 right-6 font-display text-5xl font-semibold text-chai-100" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-chai-900 text-grill-400">
                  <step.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-chai-900">
                  <span className="sr-only">Step {index + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-chai-600">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 overflow-hidden rounded-[2rem] bg-chai-900 p-8 text-center text-cream-50 sm:p-12">
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">Hungry already?</h2>
            <p className="mx-auto mt-3 max-w-xl text-cream-200">
              Free delivery on orders over {formatPrice(settings.freeDeliveryAbove)}. Cash on delivery available.
            </p>
            <Link href="/menu" className="btn btn-primary btn-lg mt-7">
              Start your order <ArrowRightIcon className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
