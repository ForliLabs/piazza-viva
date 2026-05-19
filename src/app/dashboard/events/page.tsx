import { redirect } from "next/navigation";
import Link from "next/link";
import RejectionReasonCard from "@/components/rejection-reason-card";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function DashboardEventsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  const isOrganizer = user.role === "organizer" || user.role === "admin";

  const events = isOrganizer
    ? await prisma.event.findMany({
        where: { organizerId: user.id },
        orderBy: { startDate: "desc" },
        include: {
          _count: { select: { attendances: true, tickets: true } },
        },
      })
    : await prisma.event.findMany({
        where: { attendances: { some: { userId: user.id } } },
        orderBy: { startDate: "desc" },
        include: {
          _count: { select: { attendances: true, tickets: true } },
        },
      });

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-10 lg:px-8 lg:py-14">
      <section className="flex items-center justify-between rounded-[36px] bg-white px-8 py-8 shadow-sm ring-1 ring-zinc-200 lg:px-12">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">Gestione</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">I tuoi eventi</h1>
        </div>
        <Link
          href="/events/create"
          className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          Nuovo evento
        </Link>
      </section>

      <div className="space-y-3">
        {events.map((event) => {
          const isPast = new Date(event.startDate) < new Date();
          const badgeClass =
            event.status === "cancelled"
              ? "bg-red-50 text-red-700"
              : event.status === "rejected"
                ? "bg-red-50 text-red-700"
                : event.status === "draft"
                  ? "bg-amber-50 text-amber-700"
                  : isPast
                    ? "bg-zinc-100 text-zinc-500"
                    : "bg-emerald-50 text-emerald-700";
          const badgeLabel =
            event.status === "cancelled"
              ? "Cancellato"
              : event.status === "rejected"
                ? "Rifiutato"
                : event.status === "draft"
                  ? "Bozza"
                  : isPast
                    ? "Passato"
                    : "Pubblicato";
          return (
            <div
              key={event.id}
              className="rounded-[24px] border border-zinc-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex-1 space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-zinc-950">{event.title}</h3>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${badgeClass}`}>
                        {badgeLabel}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-600">
                      {event.venue} · {new Date(event.startDate).toLocaleDateString("it-IT", {
                        day: "2-digit",
                        month: "long",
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
                      actionLabel="Correggi l'evento"
                    />
                  ) : null}
                </div>

                <div className="flex items-center gap-6 text-sm">
                  <div className="text-center">
                    <p className="font-bold text-zinc-950">{event._count.attendances}</p>
                    <p className="text-xs text-zinc-500">Interessati</p>
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-zinc-950">{event._count.tickets}</p>
                    <p className="text-xs text-zinc-500">Biglietti</p>
                  </div>
                  <Link
                    href={`/events/${event.id}`}
                    className="rounded-full border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                  >
                    Dettagli
                  </Link>
                  {isOrganizer && (
                    <Link
                      href={`/dashboard/events/${event.id}`}
                      className="rounded-full border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      ✏️ Modifica
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {events.length === 0 && (
          <div className="rounded-[24px] border border-dashed border-zinc-300 bg-white px-8 py-12 text-center">
            <p className="text-zinc-600">Nessun evento trovato.</p>
          </div>
        )}
      </div>

      <Link href="/dashboard" className="text-sm font-semibold text-rose-700">
        ← Torna alla dashboard
      </Link>
    </div>
  );
}
