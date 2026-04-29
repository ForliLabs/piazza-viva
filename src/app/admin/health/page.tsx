import { prisma } from "@/lib/db";
import { getApiMetrics, getRecentErrors, getUptimeSeconds } from "@/lib/observability";

export const dynamic = "force-dynamic";

export default async function AdminHealthPage() {
  const [
    userCount,
    eventCount,
    ticketCount,
    jobStats,
    recentJobErrors,
    notificationCount,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.event.count(),
    prisma.ticket.count({ where: { status: { in: ["active", "used"] } } }),
    prisma.job.groupBy({
      by: ["status"],
      _count: true,
    }),
    prisma.job.findMany({
      where: { status: "failed" },
      orderBy: { completedAt: "desc" },
      take: 5,
      select: { id: true, type: true, error: true, completedAt: true },
    }),
    prisma.notification.count(),
  ]);

  const metrics = getApiMetrics();
  const errors = getRecentErrors(10);
  const uptime = getUptimeSeconds();

  const jobsByStatus = Object.fromEntries(
    jobStats.map((j) => [j.status, j._count])
  );

  const formatUptime = (s: number) => {
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    return `${d}d ${h}h ${m}m`;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-950">🩺 System Health</h1>
        <p className="text-sm text-zinc-500">Monitoraggio in tempo reale della piattaforma</p>
      </div>

      {/* System overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <p className="text-xs uppercase tracking-widest text-zinc-500">Uptime</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{formatUptime(uptime)}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <p className="text-xs uppercase tracking-widest text-zinc-500">Utenti</p>
          <p className="mt-1 text-2xl font-bold text-zinc-950">{userCount}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <p className="text-xs uppercase tracking-widest text-zinc-500">Eventi</p>
          <p className="mt-1 text-2xl font-bold text-zinc-950">{eventCount}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <p className="text-xs uppercase tracking-widest text-zinc-500">Biglietti attivi</p>
          <p className="mt-1 text-2xl font-bold text-zinc-950">{ticketCount}</p>
        </div>
      </div>

      {/* Job queue */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6">
        <h2 className="font-semibold text-zinc-950">Coda lavori</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          {(["pending", "running", "completed", "failed"] as const).map((status) => (
            <div key={status} className="rounded-xl bg-zinc-50 p-3 text-center">
              <p className="text-xs uppercase text-zinc-500">{status}</p>
              <p className={`text-xl font-bold ${status === "failed" ? "text-red-600" : "text-zinc-950"}`}>
                {jobsByStatus[status] || 0}
              </p>
            </div>
          ))}
        </div>
        {recentJobErrors.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold uppercase text-red-600">Ultimi errori job</p>
            {recentJobErrors.map((j) => (
              <div key={j.id} className="rounded-lg bg-red-50 p-3 text-xs">
                <span className="font-medium">{j.type}</span>: {j.error?.slice(0, 100)}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* API metrics */}
      {metrics.length > 0 && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6">
          <h2 className="font-semibold text-zinc-950">API Performance</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead>
                <tr className="border-b border-zinc-100 text-left text-xs uppercase text-zinc-500">
                  <th className="pb-2">Endpoint</th>
                  <th className="pb-2">Richieste</th>
                  <th className="pb-2">Avg (ms)</th>
                  <th className="pb-2">P95 (ms)</th>
                  <th className="pb-2">Errori</th>
                </tr>
              </thead>
              <tbody>
                {metrics.slice(0, 15).map((m) => (
                  <tr key={m.endpoint} className="border-b border-zinc-50">
                    <td className="py-2 font-mono text-xs">{m.endpoint}</td>
                    <td className="py-2">{m.count}</td>
                    <td className="py-2">{m.avgMs}</td>
                    <td className="py-2">{m.p95Ms}</td>
                    <td className={`py-2 ${m.errorRate > 0.05 ? "text-red-600 font-semibold" : ""}`}>
                      {(m.errorRate * 100).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent errors */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6">
        <h2 className="font-semibold text-zinc-950">Errori recenti ({errors.length})</h2>
        {errors.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">Nessun errore recente ✓</p>
        ) : (
          <div className="mt-4 space-y-2">
            {errors.map((e) => (
              <div key={e.id} className="rounded-lg bg-red-50 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-red-600">{e.id}</span>
                  <span className="text-xs text-zinc-400">{new Date(e.timestamp).toLocaleString("it-IT")}</span>
                </div>
                <p className="mt-1 text-sm text-red-800">{e.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Platform stats */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6">
        <h2 className="font-semibold text-zinc-950">Statistiche piattaforma</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-zinc-50 p-3">
            <p className="text-xs text-zinc-500">Notifiche inviate</p>
            <p className="text-lg font-bold text-zinc-950">{notificationCount}</p>
          </div>
          <div className="rounded-xl bg-zinc-50 p-3">
            <p className="text-xs text-zinc-500">Stripe</p>
            <p className="text-lg font-bold text-zinc-950">
              {process.env.STRIPE_SECRET_KEY ? "✓ Configurato" : "✗ Non configurato"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
