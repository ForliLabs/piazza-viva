import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getJobStats, getRecentJobs } from "@/lib/jobs";

export const dynamic = "force-dynamic";

export default async function AdminJobsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/");

  const [stats, jobs] = await Promise.all([getJobStats(), getRecentJobs(50)]);

  const statusColors: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700",
    running: "bg-blue-50 text-blue-700",
    completed: "bg-emerald-50 text-emerald-700",
    failed: "bg-red-50 text-red-700",
    cancelled: "bg-zinc-100 text-zinc-500",
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
          Job Queue
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Monitoraggio processi in background
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Totali", value: stats.total, icon: "📊" },
          { label: "In attesa", value: stats.pending, icon: "⏳" },
          { label: "In esecuzione", value: stats.running, icon: "🔄" },
          { label: "Completati", value: stats.completed, icon: "✅" },
          { label: "Falliti", value: stats.failed, icon: "❌", highlight: stats.failed > 0 },
        ].map((stat) => (
          <div
            key={stat.label}
            className={`rounded-2xl border p-6 shadow-sm ${
              stat.highlight ? "border-red-200 bg-red-50" : "border-zinc-200 bg-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <span>{stat.icon}</span>
              <p className="text-sm font-medium text-zinc-500">{stat.label}</p>
            </div>
            <p className="mt-2 text-3xl font-bold text-zinc-950">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-zinc-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-zinc-950">Job recenti</h2>
        </div>
        <div className="divide-y divide-zinc-100">
          {jobs.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-zinc-500">
              Nessun job in coda.
            </div>
          ) : (
            jobs.map((job) => (
              <div key={job.id} className="flex items-center justify-between px-6 py-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-semibold text-zinc-950">
                      {job.type}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        statusColors[job.status] || "bg-zinc-100 text-zinc-500"
                      }`}
                    >
                      {job.status}
                    </span>
                    {job.retryCount > 0 && (
                      <span className="text-xs text-zinc-400">
                        retry {job.retryCount}/{job.maxRetries}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex gap-4 text-xs text-zinc-500">
                    <span>
                      Creato: {new Date(job.createdAt).toLocaleString("it-IT")}
                    </span>
                    {job.completedAt && (
                      <span>
                        Completato: {new Date(job.completedAt).toLocaleString("it-IT")}
                      </span>
                    )}
                    {job.error && (
                      <span className="text-red-600">Errore: {job.error}</span>
                    )}
                  </div>
                </div>
                {job.status === "failed" && (
                  <form action={`/api/admin/jobs`} method="POST">
                    <button
                      type="button"
                      className="rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                      onClick={() => {
                        fetch("/api/admin/jobs", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ action: "retry", jobId: job.id }),
                        }).then(() => window.location.reload());
                      }}
                    >
                      Riprova
                    </button>
                  </form>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
