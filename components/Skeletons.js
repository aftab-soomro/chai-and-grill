// Loading placeholders shown while data is on its way.

export function MenuGridSkeleton({ count = 8 }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="card overflow-hidden">
          <div className="skeleton aspect-[4/3] rounded-none" />
          <div className="space-y-3 p-4">
            <div className="skeleton h-4 w-3/4" />
            <div className="skeleton h-3 w-full" />
            <div className="skeleton h-3 w-2/3" />
            <div className="flex items-center justify-between pt-2">
              <div className="skeleton h-5 w-16" />
              <div className="skeleton h-8 w-20 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-4" aria-hidden="true">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="card flex items-center gap-4 p-5">
          <div className="skeleton h-14 w-14 shrink-0" />
          <div className="flex-1 space-y-2.5">
            <div className="skeleton h-4 w-1/3" />
            <div className="skeleton h-3 w-2/3" />
          </div>
          <div className="skeleton h-8 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="container-page py-10" role="status" aria-label="Loading">
      <div className="skeleton h-4 w-28" />
      <div className="skeleton mt-4 h-9 w-72 max-w-full" />
      <div className="mt-10">
        <ListSkeleton rows={4} />
      </div>
    </div>
  );
}
