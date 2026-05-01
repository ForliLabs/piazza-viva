// Loading skeletons for all major data-fetching views

export function EventCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-zinc-200 bg-white p-5">
      <div className="h-40 rounded-xl bg-zinc-100" />
      <div className="mt-4 space-y-3">
        <div className="h-4 w-3/4 rounded bg-zinc-100" />
        <div className="h-3 w-1/2 rounded bg-zinc-100" />
        <div className="flex gap-2">
          <div className="h-6 w-16 rounded-full bg-zinc-100" />
          <div className="h-6 w-20 rounded-full bg-zinc-100" />
        </div>
      </div>
    </div>
  );
}

export function EventListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <EventCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function EventDetailSkeleton() {
  return (
    <div className="mx-auto max-w-4xl animate-pulse space-y-8 px-6 py-10">
      <div className="h-64 rounded-2xl bg-zinc-100" />
      <div className="space-y-4">
        <div className="h-8 w-2/3 rounded bg-zinc-100" />
        <div className="h-4 w-1/3 rounded bg-zinc-100" />
        <div className="space-y-2">
          <div className="h-3 w-full rounded bg-zinc-100" />
          <div className="h-3 w-5/6 rounded bg-zinc-100" />
          <div className="h-3 w-4/6 rounded bg-zinc-100" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-24 rounded-xl bg-zinc-100" />
        <div className="h-24 rounded-xl bg-zinc-100" />
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-24 rounded-2xl bg-zinc-100" />
        ))}
      </div>
      <div className="space-y-4">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-16 rounded-xl bg-zinc-100" />
        ))}
      </div>
    </div>
  );
}

export function MapSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-[60vh] w-full rounded-2xl bg-zinc-100" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="animate-pulse space-y-3">
      <div className="h-10 rounded bg-zinc-100" />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-12 rounded bg-zinc-50" />
      ))}
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-2xl animate-pulse space-y-6 px-6 py-10">
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-zinc-100" />
        <div className="space-y-2">
          <div className="h-5 w-32 rounded bg-zinc-100" />
          <div className="h-3 w-48 rounded bg-zinc-100" />
        </div>
      </div>
      <div className="space-y-4">
        <div className="h-10 rounded-xl bg-zinc-100" />
        <div className="h-10 rounded-xl bg-zinc-100" />
        <div className="h-20 rounded-xl bg-zinc-100" />
      </div>
    </div>
  );
}
