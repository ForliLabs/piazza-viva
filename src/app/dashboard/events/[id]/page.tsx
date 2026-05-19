import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getEventById } from "@/lib/data";
import { getEventTicketStats } from "@/lib/tickets";
import EventEditForm from "@/components/event-edit-form";
import CopilotPanel from "@/components/copilot-panel";
import OrganizerTicketOps from "@/components/organizer-ticket-ops";
import RejectionReasonCard from "@/components/rejection-reason-card";

export const dynamic = "force-dynamic";

type EventEditPageProps = {
  params: Promise<{ id: string }>;
};

export default async function DashboardEventPage({ params }: EventEditPageProps) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  const { id } = await params;
  const event = await getEventById(id);
  if (!event) redirect("/dashboard/events");

  if (event.organizerId !== user.id && user.role !== "admin") {
    redirect("/dashboard");
  }

  const ticketStats = await getEventTicketStats(id);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-10 lg:px-8 lg:py-14">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Link href="/dashboard/events" className="text-sm font-semibold text-rose-700">
            ← Torna ai tuoi eventi
          </Link>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
            Modifica evento
          </h1>
        </div>
        <div className="flex gap-2">
          <a
            href={`/api/events/${id}/export`}
            className="rounded-full border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            📥 Esporta CSV
          </a>
          <Link
            href={`/events/${id}`}
            className="rounded-full border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            Vedi evento
          </Link>
        </div>
      </div>

      {event.status === "rejected" ? (
        <RejectionReasonCard
          category={event.rejectionCategory}
          reason={event.rejectionReason}
          actionHref="/dashboard/events"
          actionLabel="Torna alla lista eventi"
        />
      ) : null}

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-zinc-500">Biglietti venduti</p>
          <p className="mt-1 text-2xl font-bold text-zinc-950">{ticketStats.active + ticketStats.used}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-zinc-500">Check-in</p>
          <p className="mt-1 text-2xl font-bold text-zinc-950">{ticketStats.used}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-zinc-500">Cancellati</p>
          <p className="mt-1 text-2xl font-bold text-zinc-950">{ticketStats.cancelled}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-zinc-500">Ricavi</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">€{ticketStats.revenue.toFixed(2)}</p>
        </div>
      </div>

      <OrganizerTicketOps eventId={id} />
      <CopilotPanel eventId={id} />
      <EventEditForm event={event} />
    </div>
  );
}
