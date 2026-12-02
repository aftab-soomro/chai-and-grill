// "Open now" / "Closed" pill, driven by Settings.isOpen.
export default function OpenBadge({ isOpen, hours, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${
        isOpen ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
      } ${className}`}
    >
      <span className={`h-2 w-2 rounded-full ${isOpen ? "animate-pulse bg-emerald-500" : "bg-red-500"}`} aria-hidden="true" />
      {isOpen ? "Open now" : "Closed"}
      {hours && <span className="font-medium opacity-80">· {hours}</span>}
    </span>
  );
}
