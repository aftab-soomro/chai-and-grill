import { FlameIcon } from "@/components/icons";

// An endless scrolling yellow band, like the brush-stroke banners on the printed menu.
// The list is rendered twice and moved by exactly half its width, so the loop is seamless.
export default function Marquee({ items }) {
  const row = (hidden) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-8 pr-8">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-8 font-display text-2xl font-semibold whitespace-nowrap italic sm:text-3xl">
          {item}
          <FlameIcon className="h-6 w-6 shrink-0" />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="relative -rotate-1 overflow-hidden border-y-4 border-chai-950 bg-grill-500 py-4 text-chai-950 shadow-lift">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
