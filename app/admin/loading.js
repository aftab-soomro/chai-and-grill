import { ListSkeleton } from "@/components/Skeletons";

export default function AdminLoading() {
  return (
    <div role="status" aria-label="Loading">
      <div className="skeleton h-9 w-64" />
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="skeleton h-28 rounded-3xl" />
        ))}
      </div>
      <div className="mt-6">
        <ListSkeleton rows={4} />
      </div>
    </div>
  );
}
