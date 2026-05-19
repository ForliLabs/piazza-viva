import { redirect } from "next/navigation";
import Link from "next/link";
import { NoDashboardEventsState } from "@/components/empty-states";
import RejectionReasonCard from "@/components/rejection-reason-card";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  const isOrganizer = user.role === "organizer" || user.role === "admin";

  const [myEvents, attendanceCount, ticketCount] = await Promise.all([
    isOrganizer
      ? prisma.event.findMany({
          where: { organizerId: user.id },
          orderBy: { startDate: "desc" },
          take: 10,
        })
      : prisma.event.findMany({
          where: { attendances: { some: { userId: user.id } } },
          orderBy: { startDate: "desc" },
          take: 10,
        }),
    prisma.eventAttendance.count({ where: { userId: user.id } }),
    prisma.ticket.count({ where: { userId: user.id } }),
  ]);

  const totalEvents = myEvents.length;

  let totalTicketsSold = 0;
  let totalRevenue = 0;
  if (isOrganizer) {
    const eventIds = myEvents.map((event) => event.id);
    if (eventIds.length > 0) {
      const ticketStats = await prisma.ticket.aggregate({
        where: { eventId: { in: eventIds }, status: { in: ["active", "used"] } },
        _count: true,
        _sum: { price: true },
      });
      totalTicketsSold = ticketStats._count;
      totalRevenue = ticketStats._sum.price || 0;
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-10 lg:px-8 lg:py-14">
      <section className="rounded-[36px] bg-white px-8 py-10 shadow-sm ring-1 ring-zinc-200 lg:px-12">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
              {isOrganizer ? "Dashboard organizzatore" : "La tua dashboard"}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
              Ciao, {user.name || "utente"}
            </h1>
            <p className="text-sm text-zinc-600">
              Una panoramica chiara per capire cosa sta succedendo adesso: eventi, biglietti e prossime azioni.
            </p>
          </div>
          {isOrganizer ? (
            <Link
              href="/events/create"
              className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Crea nuovo evento
            </Link>
          ) : null}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[24px] border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-zinc-500">{isOrganizer ? "I tuoi eventi" : "Eventi salvati"}</p>
          <p className="mt-2 text-3xl font-bold text-zinc-950">{totalEvents}</p>
        </div>
        <div className="rounded-[24px] border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-zinc-500">Partecipazioni</p>
          <p className="mt-2 text-3xl font-bold text-zinc-950">{attendanceCount}</p>
        </div>
        <div className="rounded-[24px] border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-zinc-500">{isOrganizer ? "Biglietti venduti" : "I tuoi biglietti"}</p>
          <p className="mt-2 text-3xl font-bold text-zinc-950">{isOrganizer ? totalTicketsSold : ticketCount}</p>
        </div>
        {isOrganizer ? (
          <div className="rounded-[24px] border border-zinc-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-zinc-500">Ricavi totali</p>
            <p className="mt-2 text-3xl font-bold text-emerald-600">€{totalRevenue.toFixed(2)}</p>
          </div>
        ) : null}
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-zinc-950">
            {isOrganizer ? "I tuoi eventi" : "Eventi che ti interessano"}
          </h2>
          <Link href="/dashboard/events" className="text-sm font-semibold text-rose-700">
            Vedi tutti →
          </Link>
        </div>

        {myEvents.length > 0 ? (
          <div className="space-y-3">
            {myEvents.map((event) => {
              const isPast = new Date(event.startDate) < new Date();
              return (
                <div
                  key={event.id}
                  className="flex flex-col gap-4 rounded-[24px] border border-zinc-200 bg-white px-6 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex-1 space-y-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-semibold text-zinc-950">{event.title}</h3>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          event.status === "published"
                            ? isPast ? "bg-zinc-100 text-zinc-500" : "bg-emerald-50 text-emerald-700"
                            : event.status === "draft"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-red-50 text-red-700"
                        }`}>
                          {event.status === "published"
                            ? isPast ? "Passato" : "Pubblicato"
                            : event.status === "draft"
                              ? "Bozza"
                              : event.status === "rejected"
                                ? "Rifiutato"
                                : "Cancellato"}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-zinc-600">
                        {event.venue} · {new Date(event.startDate).toLocaleDateString("it-IT", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    {event.status === "rejected" ? (
                      <RejectionReasonCard
                        category={event.rejectionCategory}
                        reason={event.rejectionReason}
                        compact
                        actionHref={`/dashboard/events/${event.id}`}
                        actionLabel="Apri correzioni"
                      />
                    ) : null}
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/events/${event.id}`}
                      className="rounded-full border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50"
                    >
                      Vedi
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <NoDashboardEventsState isOrganizer={isOrganizer} />
        )}
      </section>

      {isOrganizer ? (
        <section className="rounded-[28px] border border-zinc-200 bg-white p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-zinc-950">Strumenti organizzatore</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Link href="/dashboard/events" className="rounded-2xl border border-zinc-200 p-5 transition hover:bg-zinc-50">
              <p className="font-semibold text-zinc-950">Gestione eventi</p>
              <p className="mt-1 text-sm text-zinc-600">Modifica, duplica e gestisci i tuoi eventi.</p>
            </Link>
            <Link href="/dashboard/analytics" className="rounded-2xl border border-zinc-200 p-5 transition hover:bg-zinc-50">
              <p className="font-semibold text-zinc-950">Analytics</p>
              <p className="mt-1 text-sm text-zinc-600">Visualizzazioni, partecipazioni e trend.</p>
            </Link>
            <Link href="/profile" className="rounded-2xl border border-zinc-200 p-5 transition hover:bg-zinc-50">
              <p className="font-semibold text-zinc-950">Profilo</p>
              <p className="mt-1 text-sm text-zinc-600">Aggiorna le tue informazioni e preferenze.</p>
            </Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}
