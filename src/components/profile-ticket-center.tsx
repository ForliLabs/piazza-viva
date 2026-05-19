"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  CalendarDays,
  CircleAlert,
  CircleCheckBig,
  MapPin,
  QrCode,
  Ticket,
  TicketX,
} from "lucide-react";

import { NoTicketsState } from "@/components/empty-states";
import { useToast } from "@/components/toast";
import { StatusChip } from "@/components/ui/status-chip";
import { formatPrice } from "@/lib/types";

export type ProfileTicketRecord = {
  id: string;
  qrCode: string;
  status: string;
  checkedIn: boolean;
  checkedAt: string | null;
  createdAt: string;
  price: number | null;
  type: string;
  event: {
    id: string;
    title: string;
    venue: string;
    startDate: string;
    status: string;
  };
};

function getTicketTypeLabel(type: string) {
  switch (type) {
    case "student":
      return "Studente";
    case "group":
      return "Gruppo";
    default:
      return "Intero";
  }
}

function getStatusMeta(ticket: ProfileTicketRecord) {
  if (ticket.checkedIn || ticket.status === "used") {
    return { label: "Usato", variant: "success" as const };
  }

  if (ticket.status === "cancelled") {
    return { label: "Annullato", variant: "danger" as const };
  }

  if (ticket.status === "refunded") {
    return { label: "Rimborsato", variant: "info" as const };
  }

  return { label: "Attivo", variant: "success" as const };
}

export default function ProfileTicketCenter({
  initialTickets,
}: {
  initialTickets: ProfileTicketRecord[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [tickets, setTickets] = useState(initialTickets);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const activeCount = useMemo(
    () => tickets.filter((ticket) => ticket.status === "active" && !ticket.checkedIn).length,
    [tickets],
  );

  async function handleCancel(ticketId: string) {
    if (pendingId) {
      return;
    }

    setPendingId(ticketId);

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel", ticketId }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || "Non siamo riusciti ad annullare il biglietto.");
      }

      setTickets((current) =>
        current.map((ticket) =>
          ticket.id === ticketId ? { ...ticket, status: "cancelled" } : ticket,
        ),
      );
      toast.success("Biglietto annullato.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Non siamo riusciti ad annullare il biglietto.",
      );
    } finally {
      setPendingId(null);
    }
  }

  return (
    <section id="tickets" className="space-y-6 scroll-mt-24">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-zinc-950">I tuoi biglietti</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Recupera il codice, controlla lo stato del check-in e annulla una
            prenotazione futura se hai cambiato programma.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700">
          <Ticket className="h-4 w-4" aria-hidden="true" />
          {activeCount} {activeCount === 1 ? "biglietto attivo" : "biglietti attivi"}
        </div>
      </div>

      {tickets.length === 0 ? (
        <NoTicketsState />
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => {
            const status = getStatusMeta(ticket);
            const isFutureEvent = new Date(ticket.event.startDate) > new Date();
            const canCancel =
              ticket.status === "active" && !ticket.checkedIn && isFutureEvent;

            return (
              <article
                key={ticket.id}
                className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-xl font-semibold text-zinc-950">
                        {ticket.event.title}
                      </h3>
                      <StatusChip variant={status.variant}>{status.label}</StatusChip>
                      <StatusChip variant="neutral">
                        {getTicketTypeLabel(ticket.type)}
                      </StatusChip>
                    </div>

                    <div className="grid gap-3 text-sm text-zinc-600 sm:grid-cols-2">
                      <div className="flex items-start gap-2 rounded-2xl bg-zinc-50 px-4 py-3">
                        <CalendarDays className="mt-0.5 h-4 w-4 text-zinc-400" aria-hidden="true" />
                        <div>
                          <p className="font-medium text-zinc-950">Quando</p>
                          <p>
                            {new Date(ticket.event.startDate).toLocaleDateString("it-IT", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 rounded-2xl bg-zinc-50 px-4 py-3">
                        <MapPin className="mt-0.5 h-4 w-4 text-zinc-400" aria-hidden="true" />
                        <div>
                          <p className="font-medium text-zinc-950">Dove</p>
                          <p>{ticket.event.venue}</p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-[24px] border border-dashed border-zinc-300 bg-zinc-50 px-4 py-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950">
                        <QrCode className="h-4 w-4" aria-hidden="true" />
                        Codice di accesso
                      </div>
                      <p className="mt-3 font-mono text-sm tracking-[0.28em] text-zinc-950">
                        {ticket.qrCode}
                      </p>
                      <p className="mt-2 text-xs text-zinc-500">
                        {ticket.checkedAt
                          ? `Check-in registrato il ${new Date(ticket.checkedAt).toLocaleDateString("it-IT", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}`
                          : "Mostra questo codice all'ingresso oppure copialo per averlo a portata di mano."}
                      </p>
                    </div>
                  </div>

                  <div className="flex w-full max-w-xs flex-col gap-3 lg:items-end">
                    <div className="rounded-[24px] bg-[#fff8ef] px-4 py-4 text-sm text-zinc-700">
                      <p className="font-semibold text-zinc-950">Dettagli</p>
                      <p className="mt-2">Tariffa: {formatPrice(ticket.price)}</p>
                      <p className="mt-1">
                        Emesso il {new Date(ticket.createdAt).toLocaleDateString("it-IT", {
                          day: "numeric",
                          month: "short",
                        })}
                      </p>
                      {ticket.event.status === "cancelled" ? (
                        <div className="mt-3 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-3 py-3 text-red-700">
                          <CircleAlert className="mt-0.5 h-4 w-4" aria-hidden="true" />
                          <p className="text-xs leading-5">
                            Questo evento risulta cancellato. Verifica eventuali
                            aggiornamenti con l&apos;organizzatore.
                          </p>
                        </div>
                      ) : null}
                      {ticket.checkedIn ? (
                        <div className="mt-3 flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-emerald-800">
                          <CircleCheckBig className="mt-0.5 h-4 w-4" aria-hidden="true" />
                          <p className="text-xs leading-5">
                            Accesso già registrato: non è necessaria alcuna altra azione.
                          </p>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap gap-2 lg:justify-end">
                      <Link
                        href={`/events/${ticket.event.id}`}
                        className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
                      >
                        Apri evento
                      </Link>
                      {canCancel ? (
                        <button
                          type="button"
                          onClick={() => void handleCancel(ticket.id)}
                          disabled={pendingId === ticket.id}
                          className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                        >
                          <TicketX className="h-4 w-4" aria-hidden="true" />
                          {pendingId === ticket.id ? "Annullamento..." : "Annulla biglietto"}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
