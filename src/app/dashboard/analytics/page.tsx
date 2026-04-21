import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { categoryMeta, type EventCategory } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  const isOrganizer = user.role === "organizer" || user.role === "admin";
  if (!isOrganizer) redirect("/dashboard");

  const events = await prisma.event.findMany({
    where: { organizerId: user.id },
    include: {
      _count: { select: { attendances: true, tickets: true } },
    },
  });

  // Category distribution
  const categoryDistribution = events.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + 1;
    return acc;
  }, {});

  // Ticket stats
  const eventIds = events.map((e) => e.id);
  const ticketStats = eventIds.length > 0
    ? await prisma.ticket.groupBy({
        by: ["status"],
        where: { eventId: { in: eventIds } },
        _count: true,
      })
    : [];

  const totalAttendances = events.reduce((sum, e) => sum + e._count.attendances, 0);
  const totalTickets = events.reduce((sum, e) => sum + e._count.tickets, 0);

  const revenue = eventIds.length > 0
    ? await prisma.ticket.aggregate({
        where: { eventId: { in: eventIds }, status: { in: ["active", "used"] } },
        _sum: { price: true },
      })
    : { _sum: { price: null } };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-10 lg:px-8 lg:py-14">
      <section className="rounded-[36px] bg-white px-8 py-10 shadow-sm ring-1 ring-zinc-200 lg:px-12">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">Analytics</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950">
          Panoramica delle tue performance
        </h1>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[24px] border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-zinc-500">Eventi creati</p>
          <p className="mt-2 text-3xl font-bold text-zinc-950">{events.length}</p>
        </div>
        <div className="rounded-[24px] border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-zinc-500">Totale interessati</p>
          <p className="mt-2 text-3xl font-bold text-zinc-950">{totalAttendances}</p>
        </div>
        <div className="rounded-[24px] border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-zinc-500">Biglietti emessi</p>
          <p className="mt-2 text-3xl font-bold text-zinc-950">{totalTickets}</p>
        </div>
        <div className="rounded-[24px] border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-zinc-500">Ricavi totali</p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">€{(revenue._sum.price || 0).toFixed(2)}</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-[28px] border border-zinc-200 bg-white p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-zinc-950">Distribuzione per categoria</h2>
          <div className="mt-6 space-y-3">
            {Object.entries(categoryDistribution).map(([cat, count]) => {
              const meta = categoryMeta[cat as EventCategory];
              const percentage = events.length > 0 ? Math.round((count / events.length) * 100) : 0;
              return (
                <div key={cat} className="flex items-center gap-4">
                  <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${meta?.badge || ""}`}>
                    {meta?.label || cat}
                  </span>
                  <div className="flex-1">
                    <div className="h-2 rounded-full bg-zinc-100">
                      <div
                        className="h-2 rounded-full bg-rose-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-zinc-700">{count}</span>
                </div>
              );
            })}
            {Object.keys(categoryDistribution).length === 0 && (
              <p className="text-sm text-zinc-500">Nessun dato disponibile.</p>
            )}
          </div>
        </section>

        <section className="rounded-[28px] border border-zinc-200 bg-white p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-zinc-950">Stato biglietti</h2>
          <div className="mt-6 space-y-4">
            {ticketStats.map((stat) => (
              <div key={stat.status} className="flex items-center justify-between">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  stat.status === "active" ? "bg-emerald-50 text-emerald-700" :
                  stat.status === "used" ? "bg-sky-50 text-sky-700" :
                  stat.status === "cancelled" ? "bg-red-50 text-red-700" :
                  "bg-zinc-100 text-zinc-700"
                }`}>
                  {stat.status === "active" ? "Attivi" :
                   stat.status === "used" ? "Utilizzati" :
                   stat.status === "cancelled" ? "Cancellati" :
                   stat.status}
                </span>
                <span className="text-lg font-bold text-zinc-950">{stat._count}</span>
              </div>
            ))}
            {ticketStats.length === 0 && (
              <p className="text-sm text-zinc-500">Nessun biglietto emesso.</p>
            )}
          </div>
        </section>
      </div>

      <Link href="/dashboard" className="text-sm font-semibold text-rose-700">
        ← Torna alla dashboard
      </Link>
    </div>
  );
}
