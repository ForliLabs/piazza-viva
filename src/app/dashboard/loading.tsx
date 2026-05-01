import { DashboardSkeleton } from "@/components/loading-skeletons";

export default function Loading() {
  return (
    <div className="space-y-8">
      <div className="animate-pulse">
        <div className="h-8 w-48 rounded bg-zinc-100" />
        <div className="mt-2 h-4 w-72 rounded bg-zinc-100" />
      </div>
      <DashboardSkeleton />
    </div>
  );
}
