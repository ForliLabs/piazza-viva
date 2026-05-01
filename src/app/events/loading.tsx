import { EventListSkeleton } from "@/components/loading-skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
      <div className="mb-8 animate-pulse space-y-3">
        <div className="h-8 w-48 rounded bg-zinc-100" />
        <div className="h-4 w-96 rounded bg-zinc-100" />
      </div>
      <EventListSkeleton count={6} />
    </div>
  );
}
