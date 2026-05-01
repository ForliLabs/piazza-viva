import { MapSkeleton } from "@/components/loading-skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
      <div className="mb-6 animate-pulse">
        <div className="h-8 w-48 rounded bg-zinc-100" />
      </div>
      <MapSkeleton />
    </div>
  );
}
