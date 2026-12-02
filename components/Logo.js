// Chai & Grill logo: a chai cup with rising steam, plus the wordmark.
export default function Logo({ inverted = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-chai-900 text-grill-400 shadow-sm ring-1 ring-chai-800">
        <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true" focusable="false">
          <path d="M6.5 14h15.5v3.6a7.2 7.2 0 0 1-7.2 7.2h-1.1a7.2 7.2 0 0 1-7.2-7.2V14Z" fill="currentColor" />
          <path d="M22 15.2h1.7a2.9 2.9 0 0 1 0 5.8H21.4" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <path
            d="M11.5 4.5c-1.6 2 1.6 3.1 0 5.6M16.2 4.5c-1.6 2 1.6 3.1 0 5.6"
            fill="none"
            stroke="#fdf7ee"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className={`font-display text-xl font-semibold tracking-tight ${inverted ? "text-cream-50" : "text-chai-900"}`}>
        Chai <span className={inverted ? "text-grill-400" : "text-grill-600"}>&amp;</span> Grill
      </span>
    </span>
  );
}
