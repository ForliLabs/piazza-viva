function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-2xl bg-zinc-100 ${className}`} />;
}

export function HomePageSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-6 py-10 lg:px-8 lg:py-16">
      <SkeletonBlock className="h-[420px] w-full rounded-[40px]" />
      <SkeletonBlock className="h-72 w-full rounded-[36px]" />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <SkeletonBlock key={index} className="h-56 w-full rounded-[30px]" />
        ))}
      </div>
      <SkeletonBlock className="h-80 w-full rounded-[36px]" />
    </div>
  );
}

export function EventCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[28px] border border-zinc-200 bg-white p-5 shadow-sm">
      <SkeletonBlock className="h-40 w-full rounded-[24px]" />
      <div className="mt-5 space-y-3">
        <div className="flex gap-2">
          <SkeletonBlock className="h-6 w-24 rounded-full" />
          <SkeletonBlock className="h-6 w-20 rounded-full" />
        </div>
        <SkeletonBlock className="h-7 w-4/5" />
        <SkeletonBlock className="h-4 w-2/3" />
        <SkeletonBlock className="h-4 w-1/2" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-5/6" />
      </div>
    </div>
  );
}

export function EventListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <EventCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function EventDetailSkeleton() {
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[1.2fr_0.8fr] lg:px-8 lg:py-14">
      <div className="space-y-6 rounded-[36px] border border-zinc-200 bg-white p-8 shadow-sm">
        <div className="flex gap-2">
          <SkeletonBlock className="h-8 w-24 rounded-full" />
          <SkeletonBlock className="h-8 w-20 rounded-full" />
        </div>
        <SkeletonBlock className="h-12 w-4/5" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SkeletonBlock className="h-28 w-full rounded-[24px]" />
          <SkeletonBlock className="h-28 w-full rounded-[24px]" />
        </div>
        <SkeletonBlock className="h-16 w-full rounded-[24px]" />
        <SkeletonBlock className="h-16 w-full rounded-[24px]" />
        <SkeletonBlock className="h-48 w-full rounded-[28px]" />
        <SkeletonBlock className="h-56 w-full rounded-[28px]" />
      </div>
      <div className="space-y-6">
        <SkeletonBlock className="h-64 w-full rounded-[36px]" />
        <SkeletonBlock className="h-72 w-full rounded-[36px]" />
        <SkeletonBlock className="h-48 w-full rounded-[36px]" />
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <SkeletonBlock key={index} className="h-28 w-full rounded-[24px]" />
        ))}
      </div>
      <div className="space-y-4">
        {Array.from({ length: 4 }, (_, index) => (
          <SkeletonBlock key={index} className="h-24 w-full rounded-[24px]" />
        ))}
      </div>
    </div>
  );
}

export function DashboardPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-10 lg:px-8 lg:py-14">
      <SkeletonBlock className="h-44 w-full rounded-[36px]" />
      <DashboardSkeleton />
    </div>
  );
}

export function MapSkeleton() {
  return <SkeletonBlock className="h-[60vh] w-full rounded-[32px]" />;
}

export function EventsPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-10 lg:px-8 lg:py-14">
      <SkeletonBlock className="h-52 w-full rounded-[36px]" />
      <SkeletonBlock className="h-44 w-full rounded-[32px]" />
      <EventListSkeleton count={6} />
    </div>
  );
}

export function MapPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-10 lg:px-8 lg:py-14">
      <SkeletonBlock className="h-40 w-full rounded-[36px]" />
      <MapSkeleton />
    </div>
  );
}

export function FeedPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-10 lg:px-8 lg:py-14">
      <SkeletonBlock className="h-40 w-full rounded-[36px]" />
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          {Array.from({ length: 3 }, (_, index) => (
            <SkeletonBlock key={index} className="h-40 w-full rounded-[28px]" />
          ))}
        </div>
        <div className="space-y-6">
          {Array.from({ length: 3 }, (_, index) => (
            <SkeletonBlock key={index} className="h-52 w-full rounded-[28px]" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function DemandPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-10 lg:px-8 lg:py-14">
      <SkeletonBlock className="h-40 w-full rounded-[36px]" />
      <SkeletonBlock className="h-72 w-full rounded-[28px]" />
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <SkeletonBlock key={index} className="h-72 w-full rounded-[28px]" />
        ))}
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <SkeletonBlock className="h-16 w-16 rounded-full" />
        <div className="space-y-2">
          <SkeletonBlock className="h-5 w-40" />
          <SkeletonBlock className="h-4 w-56" />
        </div>
      </div>
      <SkeletonBlock className="h-32 w-full rounded-[28px]" />
      <SkeletonBlock className="h-80 w-full rounded-[32px]" />
    </div>
  );
}

export function ProfilePageSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-6 py-10 lg:px-8 lg:py-14">
      <SkeletonBlock className="h-40 w-full rounded-[36px]" />
      <ProfileSkeleton />
      <SkeletonBlock className="h-56 w-full rounded-[32px]" />
    </div>
  );
}

export function CalendarPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-10 lg:px-8 lg:py-14">
      <SkeletonBlock className="h-40 w-full rounded-[36px]" />
      <SkeletonBlock className="h-12 w-64 rounded-full" />
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: 35 }, (_, index) => (
          <SkeletonBlock key={index} className="h-20 w-full rounded-[20px]" />
        ))}
      </div>
    </div>
  );
}

export function VenuesPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-10 lg:px-8 lg:py-14">
      <SkeletonBlock className="h-44 w-full rounded-[36px]" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <SkeletonBlock key={index} className="h-48 w-full rounded-[28px]" />
        ))}
      </div>
    </div>
  );
}
