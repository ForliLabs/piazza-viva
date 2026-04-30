import { getPlatformAnalytics } from "@/lib/analytics";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const analytics = await getPlatformAnalytics();

  const [totalEvents, totalUsers, totalTickets, revenueData] = await Promise.all([
    prisma.event.count(),
    prisma.user.count(),
    prisma.ticket.count({ where: { status: { in: ["active", "used"] } } }),
    prisma.ticket.aggregate({
      where: { status: { in: ["active", "used"] } },
      _sum: { price: true },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-950">📈 Analytics Piattaforma</h1>
        <p className="text-sm text-zinc-500">Metriche di conversione e performance</p>
      </div>

      {/* Overview cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <p className="text-xs uppercase tracking-widest text-zinc-500">Eventi totali</p>
          <p className="mt-1 text-3xl font-bold text-zinc-950">{totalEvents}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <p className="text-xs uppercase tracking-widest text-zinc-500">Utenti</p>
          <p className="mt-1 text-3xl font-bold text-zinc-950">{totalUsers}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <p className="text-xs uppercase tracking-widest text-zinc-500">Biglietti venduti</p>
          <p className="mt-1 text-3xl font-bold text-zinc-950">{totalTickets}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <p className="text-xs uppercase tracking-widest text-zinc-500">Revenue</p>
          <p className="mt-1 text-3xl font-bold text-emerald-600">
            €{(revenueData._sum.price || 0).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Conversion funnel */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6">
        <h2 className="font-semibold text-zinc-950">Funnel di conversione globale</h2>
        {analytics.overallFunnel.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">Nessun dato di funnel ancora disponibile</p>
        ) : (
          <div className="mt-4 space-y-3">
            {analytics.overallFunnel.map((step, i) => {
              const maxCount = Math.max(...analytics.overallFunnel.map((s) => s.count), 1);
              const width = Math.max(5, (step.count / maxCount) * 100);

              return (
                <div key={step.action} className="flex items-center gap-4">
                  <div className="w-40 text-right text-sm text-zinc-600">{step.label}</div>
                  <div className="flex-1">
                    <div
                      className="rounded-full bg-gradient-to-r from-rose-500 to-amber-500 py-2 px-3 text-xs font-semibold text-white"
                      style={{ width: `${width}%` }}
                    >
                      {step.count}
                    </div>
                  </div>
                  {i > 0 && (
                    <div className="w-16 text-right text-xs text-zinc-400">
                      ↓ {analytics.overallFunnel[i - 1]?.count
                        ? Math.round(((analytics.overallFunnel[i - 1].count - step.count) / analytics.overallFunnel[i - 1].count) * 100)
                        : 0}%
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Top organizers */}
      {analytics.topOrganizers.length > 0 && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6">
          <h2 className="font-semibold text-zinc-950">Top organizzatori</h2>
          <div className="mt-4 space-y-2">
            {analytics.topOrganizers.map((o, i) => (
              <div key={o.organizerId} className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-2">
                <span className="text-sm">
                  <span className="font-bold text-zinc-400">#{i + 1}</span>
                  {" "}{o.organizerId}
                </span>
                <span className="text-sm font-semibold text-zinc-950">{o.eventCount} eventi</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
