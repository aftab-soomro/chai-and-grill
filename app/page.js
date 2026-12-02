import Link from "next/link";
import MenuItemCard from "@/components/MenuItemCard";
import OpenBadge from "@/components/OpenBadge";
import CountUp from "@/components/fx/CountUp";
import Embers from "@/components/fx/Embers";
import HeroVisual from "@/components/fx/HeroVisual";
import Marquee from "@/components/fx/Marquee";
import Reveal from "@/components/fx/Reveal";
import Spotlight from "@/components/fx/Spotlight";
import { getMenuItems } from "@/lib/menu";
import { getSettings } from "@/lib/settings";
import { formatPrice } from "@/lib/utils";
import { ArrowRightIcon, BagIcon, BikeIcon, CashIcon, MapPinIcon, PhoneIcon, PotIcon } from "@/components/icons";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=1400&q=80";

const STEPS = [
  { icon: BagIcon, title: "Pick your favourites", text: "Pizza, chai, BBQ, karahi and deals. Prices are live from our kitchen." },
  { icon: CashIcon, title: "Checkout in seconds", text: "Pay cash on delivery or online. Totals and delivery are calculated for you." },
  { icon: PotIcon, title: "We fire up the kitchen", text: "Your order reaches us instantly — no waiting for a WhatsApp reply." },
  { icon: BikeIcon, title: "Track it to your door", text: "Follow every step live, from our kitchen to your doorstep." },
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

      {/* Hero — black like the printed menu, with a cursor spotlight, rising embers and a 3D photo */}
      <Spotlight className="overflow-hidden bg-chai-950 text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -top-48 -right-40 h-[520px] w-[520px] rounded-full bg-grill-500/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-56 -left-40 h-[460px] w-[460px] rounded-full bg-grill-400/10 blur-3xl" />
        <Embers />
        <div className="relative container-page grid items-center gap-14 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div className="animate-fade-up">
            <div className="flex flex-wrap items-center gap-3">
              <OpenBadge isOpen={settings.isOpen} hours={settings.openingHours} />
              <span className="glass-dark rounded-full px-3 py-1 text-xs font-bold tracking-[0.16em] text-grill-400 uppercase">
                Express Kitchen · Sukkur
              </span>
            </div>
            <h1 className="mt-6 font-display text-4xl leading-[1.25] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Near, far, wherever you are —{" "}
              <span className="box-decoration-clone rounded-lg bg-grill-500 px-2 text-chai-950">we are delivering!</span>
            </h1>
            {settings.tagline && <p className="text-shine mt-5 font-display text-3xl italic">{settings.tagline}</p>}
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-cream-200">
              Pizza, kadak chai, BBQ and karahi — ordered in under a minute. Pay cash or online and watch your
              order travel from our kitchen to your door, live.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/menu" className="btn btn-primary btn-lg shadow-[0_0_40px_-8px_rgb(245_184_0/0.8)]">
                Order now <ArrowRightIcon className="h-5 w-5" />
              </Link>
              <Link href="/menu?category=pizza" className="btn btn-lg glass-dark text-white hover:bg-white/15">
                See pizzas
              </Link>
            </div>
            <dl className="glass-dark mt-10 grid max-w-lg grid-cols-3 gap-4 rounded-2xl p-5">
              <div>
                <dt className="text-xs font-medium text-chai-300">Delivery</dt>
                <dd className="mt-1 font-bold"><CountUp value={settings.deliveryCharge} format="price" /></dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-chai-300">Free delivery over</dt>
                <dd className="mt-1 font-bold"><CountUp value={settings.freeDeliveryAbove} format="price" /></dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-chai-300">Pay with</dt>
                <dd className="mt-1 font-bold">Cash or online</dd>
              </div>
            </dl>
          </div>

          <div className="animate-fade-up">
            <HeroVisual src={HERO_IMAGE} alt="Chicken tikka skewers sizzling over a charcoal grill" />
          </div>
        </div>
      </Spotlight>

      <div className="relative z-10 -mt-3 overflow-x-clip">
        <Marquee items={["Pizza", "Kadak Chai", "BBQ & Grill", "Karahi & Handi", "Rolls & Burgers", "Veggie Special", "We Serve Passion"]} />
      </div>

      {/* Hot selling */}
      <section aria-labelledby="popular-title" className="py-14">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Most ordered</p>
              <h2 id="popular-title" className="mt-2 font-display text-3xl font-semibold text-chai-950 sm:text-4xl">
                Hot selling right now
              </h2>
            </div>
            <Link href="/menu" className="btn btn-outline btn-sm">
              Full menu <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map((item, index) => (
              <Reveal key={item.id} delay={(index % 4) * 90} className="h-full">
                <MenuItemCard item={item} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Today's deals */}
      <section id="deals" aria-labelledby="deals-title" className="scroll-mt-24 bg-white py-14">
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
            <p className="mt-8 rounded-3xl bg-cream-100 p-8 text-center text-chai-600">No deals today — check back tomorrow!</p>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {deals.map((item, index) => (
                <Reveal key={item.id} delay={(index % 4) * 90} className="h-full">
                  <MenuItemCard item={item} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Our branches */}
      {settings.branches.length > 0 && (
        <section aria-labelledby="branches-title" className="py-16">
          <div className="container-page">
            <p className="eyebrow">Visit or call for delivery</p>
            <h2 id="branches-title" className="mt-2 font-display text-3xl font-semibold text-chai-950 sm:text-4xl">
              Our Branches
            </h2>
            <p className="mt-2 text-chai-600">We only have these two branches in Sukkur.</p>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {settings.branches.map((branch, index) => (
                <Reveal key={branch.name} delay={index * 120} className="h-full">
                <article className="group relative h-full overflow-hidden rounded-3xl border-l-8 border-grill-500 bg-chai-950 p-6 text-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-8">
                  <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-grill-500/20 blur-2xl transition duration-500 group-hover:scale-150" />
                  <h3 className="text-sm font-extrabold tracking-[0.16em] text-grill-400 uppercase">{branch.name}</h3>
                  <p className="mt-3 flex gap-2.5 text-lg font-semibold">
                    <MapPinIcon className="mt-1 h-5 w-5 shrink-0 text-grill-400" />
                    {branch.address}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {branch.phones.map((phone) => (
                      <a key={phone} href={`tel:${phone.replace(/\D/g, "")}`} className="btn btn-primary btn-sm">
                        <PhoneIcon className="h-4 w-4" /> {phone}
                      </a>
                    ))}
                  </div>
                </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section aria-labelledby="how-title" className="bg-white py-16">
        <div className="container-page">
          <div className="text-center">
            <p className="eyebrow">How it works</p>
            <h2 id="how-title" className="mt-2 font-display text-3xl font-semibold text-chai-950 sm:text-4xl">
              From our kitchen to your door in four steps
            </h2>
          </div>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <Reveal as="li" key={step.title} delay={index * 120} className="card group relative p-6 transition hover:-translate-y-1 hover:shadow-lift">
                <span className="absolute top-5 right-6 font-display text-5xl font-semibold text-chai-100" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-chai-950 text-grill-400 transition duration-500 group-hover:-rotate-8 group-hover:scale-110">
                  <step.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-chai-900">
                  <span className="sr-only">Step {index + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-chai-600">{step.text}</p>
              </Reveal>
            ))}
          </ol>
          <Reveal className="relative mt-12 overflow-hidden rounded-[2rem] bg-grill-500 p-8 text-center text-chai-950 sm:p-12">
            <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 animate-float-slow rounded-full bg-white/30 blur-2xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -bottom-24 h-64 w-64 animate-float rounded-full bg-chai-950/10 blur-2xl" />
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">Hungry already?</h2>
            <p className="mx-auto mt-3 max-w-xl font-medium">
              Free delivery on orders over {formatPrice(settings.freeDeliveryAbove)}. Cash on delivery available.
            </p>
            <Link href="/menu" className="btn btn-dark btn-lg mt-7">
              Start your order <ArrowRightIcon className="h-5 w-5" />
            </Link>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
