import { prisma } from "@/lib/db";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [
    totalUsers,
    totalEvents,
    publishedEvents,
    draftEvents,
    totalTickets,
    activeTickets,
    totalAttendances,
    scrapedSources,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.event.count(),
    prisma.event.count({ where: { status: "published" } }),
    prisma.event.count({ where: { status: "draft" } }),
    prisma.ticket.count(),
    prisma.ticket.count({ where: { status: "active" } }),
    prisma.eventAttendance.count(),
    prisma.scrapedSource.count(),
  ]);

  const revenueResult = await prisma.ticket.aggregate({
    where: { status: { in: ["active", "used"] } },
    _sum: { price: true },
  });
  const totalRevenue = revenueResult._sum.price || 0;

  const recentUsers = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });

  const stats = [
    { label: "Utenti totali", value: totalUsers, icon: "👥" },
    { label: "Eventi pubblicati", value: publishedEvents, icon: "📅" },
    { label: "Bozze da moderare", value: draftEvents, icon: "📋", highlight: draftEvents > 0 },
    { label: "Biglietti venduti", value: activeTickets, icon: "🎟️" },
    { label: "Partecipazioni", value: totalAttendances, icon: "✋" },
    { label: "Ricavi totali", value: `€${totalRevenue.toFixed(2)}`, icon: "💰" },
    { label: "Sorgenti scraper", value: scrapedSources, icon: "🔗" },
    { label: "Biglietti totali", value: totalTickets, icon: "📊" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
          Pannello amministratore
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Panoramica della piattaforma PiazzaViva
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-2xl border p-6 shadow-sm ${
              stat.highlight
                ? "border-amber-200 bg-amber-50"
                : "border-zinc-200 bg-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">{stat.icon}</span>
              <p className="text-sm font-medium text-zinc-500">{stat.label}</p>
            </div>
            <p className="mt-2 text-3xl font-bold text-zinc-950">{stat.value}</p>
          </div>
        ))}
      </div>

      {draftEvents > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-amber-900">
                {draftEvents} {draftEvents === 1 ? "evento in attesa" : "eventi in attesa"} di moderazione
              </h2>
              <p className="mt-1 text-sm text-amber-700">
                Eventi scrappati o segnalati che richiedono revisione.
              </p>
            </div>
            <Link
              href="/admin/queue"
              className="rounded-full bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
            >
              Rivedi ora
            </Link>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-950">Utenti recenti</h2>
          <Link href="/admin/users" className="text-sm font-semibold text-rose-700">
            Vedi tutti →
          </Link>
        </div>
        <div className="mt-4 space-y-3">
          {recentUsers.map((user) => (
            <div
              key={user.id}
              className="flex items-center justify-between rounded-xl border border-zinc-100 px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-zinc-950">{user.name || user.email}</p>
                <p className="text-xs text-zinc-500">{user.email}</p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  user.role === "admin"
                    ? "bg-purple-50 text-purple-700"
                    : user.role === "organizer"
                      ? "bg-blue-50 text-blue-700"
                      : "bg-zinc-100 text-zinc-600"
                }`}
              >
                {user.role}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <Link
          href="/admin/users"
          className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:border-zinc-300 hover:shadow-md"
        >
          <p className="text-2xl">👥</p>
          <h3 className="mt-3 font-semibold text-zinc-950">Gestione utenti</h3>
          <p className="mt-1 text-sm text-zinc-600">Assegna ruoli, gestisci account.</p>
        </Link>
        <Link
          href="/admin/events"
          className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:border-zinc-300 hover:shadow-md"
        >
          <p className="text-2xl">📅</p>
          <h3 className="mt-3 font-semibold text-zinc-950">Tutti gli eventi</h3>
          <p className="mt-1 text-sm text-zinc-600">Modera, nascondi, gestisci eventi.</p>
        </Link>
        <Link
          href="/admin/queue"
          className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:border-zinc-300 hover:shadow-md"
        >
          <p className="text-2xl">📋</p>
          <h3 className="mt-3 font-semibold text-zinc-950">Coda moderazione</h3>
          <p className="mt-1 text-sm text-zinc-600">Approva o rifiuta eventi in bozza.</p>
        </Link>
        <Link
          href="/admin/jobs"
          className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:border-zinc-300 hover:shadow-md"
        >
          <p className="text-2xl">⚙️</p>
          <h3 className="mt-3 font-semibold text-zinc-950">Job Queue</h3>
          <p className="mt-1 text-sm text-zinc-600">Processi in background e schedulati.</p>
        </Link>
        <Link
          href="/admin/ai"
          className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:border-zinc-300 hover:shadow-md"
        >
          <p className="text-2xl">🤖</p>
          <h3 className="mt-3 font-semibold text-zinc-950">AI Intelligence</h3>
          <p className="mt-1 text-sm text-zinc-600">Classificazione e NLU search.</p>
        </Link>
      </div>
    </div>
  );
}
