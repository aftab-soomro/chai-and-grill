import { MenuGridSkeleton } from "@/components/Skeletons";

export default function MenuLoading() {
  return (
    <div className="container-page pt-8 pb-12 sm:pt-12" role="status" aria-label="Loading the menu">
      <div className="skeleton h-4 w-36" />
      <div className="skeleton mt-3 h-11 w-56" />
      <div className="mt-8 flex gap-2 overflow-hidden">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="skeleton h-9 w-28 shrink-0 rounded-full" />
        ))}
      </div>
      <div className="mt-8">
        <MenuGridSkeleton count={8} />
      </div>
    </div>
  );
}
