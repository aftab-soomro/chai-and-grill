import Image from "next/image";

// Chai & Grill logo (public/logo.png) next to the wordmark.
// The image is decorative (alt=""), because the wordmark text right beside it
// already says the restaurant's name for screen readers.
export default function Logo({ inverted = false, size = 44 }) {
  return (
    <span className="flex items-center gap-2.5">
      <Image
        src="/logo.png"
        alt=""
        width={size}
        height={size}
        priority
        className={`rounded-xl shadow-sm ring-1 ${inverted ? "ring-chai-700" : "ring-chai-900/20"}`}
      />
      <span className="leading-none">
        <span className={`block font-display text-xl font-semibold tracking-tight ${inverted ? "text-white" : "text-chai-950"}`}>
          Chai <span className={inverted ? "text-grill-400" : "text-grill-700"}>&amp;</span> Grill
        </span>
        <span
          className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-extrabold tracking-[0.18em] uppercase ${
            inverted ? "bg-grill-500 text-chai-950" : "bg-chai-950 text-grill-400"
          }`}
        >
          Express Kitchen
        </span>
      </span>
    </span>
  );
}
