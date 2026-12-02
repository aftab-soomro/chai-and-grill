"use client";

import Image from "next/image";
import useTilt from "@/components/fx/useTilt";
import { FlameIcon, MapPinIcon, StarIcon } from "@/components/icons";

// The hero photo: tilts in 3D with the mouse, with glass info chips floating around it.
export default function HeroVisual({ src, alt }) {
  const tilt = useTilt({ max: 7, lift: -4 });

  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none" style={{ perspective: "1200px" }}>
      {/* slowly rotating dashed ring behind the photo */}
      <div
        aria-hidden="true"
        className="absolute -inset-6 hidden animate-spin-slow rounded-[3rem] sm:block border-2 border-dashed border-grill-500/40"
      />
      <div {...tilt} className="tilt relative">
        <div className="relative aspect-[4/3.3] overflow-hidden rounded-[2.5rem] shadow-lift ring-4 ring-grill-500">
          <Image src={src} alt={alt} fill priority sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-linear-to-t from-chai-950/50 via-transparent to-transparent" />
          <span className="tilt-glare" aria-hidden="true" />
        </div>

        <div className="glass-strong absolute -bottom-6 left-3 flex animate-float items-center gap-3 rounded-2xl p-3 pr-5 text-chai-950 sm:-left-8">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-grill-500 text-chai-950">
            <FlameIcon className="h-6 w-6" />
          </span>
          <span>
            <span className="block text-sm font-bold">Fresh &amp; hot</span>
            <span className="block text-xs text-chai-600">Made to order, never reheated</span>
          </span>
        </div>

        <div
          className="glass-dark absolute -top-5 right-3 animate-float-slow rounded-2xl px-4 py-3 text-white sm:-right-6"
          style={{ animationDelay: "-3s" }}
        >
          <span className="block text-xs font-semibold text-grill-400">Live tracking</span>
          <span className="flex items-center gap-1.5 text-sm font-bold">
            <MapPinIcon className="h-4 w-4 text-grill-400" /> Kitchen → your door
          </span>
        </div>

        <div
          className="glass absolute top-1/2 -right-4 hidden animate-float items-center gap-2 rounded-full px-3 py-2 text-chai-950 sm:flex"
          style={{ animationDelay: "-1.5s" }}
        >
          <StarIcon className="h-4 w-4 fill-grill-500 text-grill-500" />
          <span className="text-xs font-bold">20 pizzas · 5 sizes</span>
        </div>
      </div>
    </div>
  );
}
