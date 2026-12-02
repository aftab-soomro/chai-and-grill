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
      <span className={`font-display text-xl font-semibold tracking-tight ${inverted ? "text-cream-50" : "text-chai-900"}`}>
        Chai <span className={inverted ? "text-grill-400" : "text-grill-600"}>&amp;</span> Grill
      </span>
    </span>
  );
}
