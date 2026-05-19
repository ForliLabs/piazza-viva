"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CircleAlert,
  CircleCheckBig,
  QrCode,
  ScanLine,
  Ticket,
  TicketCheck,
} from "lucide-react";

import { useToast } from "@/components/toast";
import { StatusChip } from "@/components/ui/status-chip";
import { formatPrice } from "@/lib/types";

const typeLabels: Record<string, string> = {
  general: "Intero",
  student: "Studente",
  group: "Gruppo",
};

type ManagedTicket = {
  id: string;
  qrCode: string;
  status: string;
  checkedIn: boolean;
  checkedAt: string | null;
  type: string;
  price: number | null;
  name: string;
  email: string;
  event: {
    id: string;
    title: string;
    venue: string;
    startDate: string;
  };
};

function getStatusMeta(ticket: ManagedTicket) {
  if (ticket.checkedIn || ticket.status === "used") {
    return { label: "Già registrato", variant: "success" as const };
  }

  if (ticket.status === "cancelled") {
    return { label: "Annullato", variant: "danger" as const };
  }

  return { label: "Valido", variant: "success" as const };
}

export default function OrganizerTicketOps({ eventId }: { eventId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [qrCode, setQrCode] = useState("");
  const [ticket, setTicket] = useState<ManagedTicket | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [checkInLoading, setCheckInLoading] = useState(false);

  async function handleLookup() {
    const normalized = qrCode.trim();
    if (!normalized) {
      setError("Inserisci o incolla un codice QR valido.");
      setTicket(null);
      return;
    }

    setLookupLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/tickets?qr=${encodeURIComponent(normalized)}`);
      const payload = (await response.json()) as { error?: string; ticket?: ManagedTicket };

      if (!response.ok || !payload.ticket) {
        throw new Error(payload.error || "Biglietto non trovato.");
      }

      setTicket(payload.ticket);
      if (payload.ticket.event.id !== eventId) {
        setError("Questo codice appartiene a un altro evento.");
      }
    } catch (lookupError) {
      setTicket(null);
      setError(
        lookupError instanceof Error ? lookupError.message : "Biglietto non trovato.",
      );
    } finally {
      setLookupLoading(false);
    }
  }

  async function handleCheckIn() {
    if (!ticket || checkInLoading || ticket.event.id !== eventId) {
      return;
    }

    setCheckInLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "checkin", qrCode: ticket.qrCode }),
      });
      const payload = (await response.json()) as { error?: string; ticket?: ManagedTicket };

      if (!response.ok || !payload.ticket) {
        throw new Error(payload.error || "Check-in non riuscito.");
      }

      setTicket(payload.ticket);
      toast.success("Check-in registrato.");
      router.refresh();
    } catch (checkInError) {
      const message =
        checkInError instanceof Error ? checkInError.message : "Check-in non riuscito.";
      setError(message);
      toast.error(message);
    } finally {
      setCheckInLoading(false);
    }
  }

  const status = ticket ? getStatusMeta(ticket) : null;
  const canCheckIn =
    !!ticket &&
    ticket.event.id === eventId &&
    ticket.status === "active" &&
    !ticket.checkedIn;

  return (
    <section className="rounded-[32px] border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-700">
            Attendee ops
          </p>
          <h2 className="text-2xl font-semibold text-zinc-950">
            Check-in rapido del giorno evento
          </h2>
          <p className="max-w-2xl text-sm leading-6 text-zinc-600">
            Incolla un codice QR/manuale per verificare un biglietto e segnare
            l&apos;ingresso. L&apos;export CSV resta disponibile nei quick actions in alto.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-semibold text-zinc-700">
          <ScanLine className="h-4 w-4" aria-hidden="true" />
          Verifica live
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="flex-1 space-y-2 text-sm font-medium text-zinc-700" htmlFor="ticket-lookup-code">
          <span className="sr-only">Codice biglietto</span>
          <input
            id="ticket-lookup-code"
            value={qrCode}
            onChange={(event) => setQrCode(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void handleLookup();
              }
            }}
            placeholder="PV-ABC123..."
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          />
        </label>
        <button
          type="button"
          onClick={() => void handleLookup()}
          disabled={lookupLoading}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:bg-zinc-400"
        >
          <QrCode className="h-4 w-4" aria-hidden="true" />
          {lookupLoading ? "Ricerca..." : "Cerca biglietto"}
        </button>
      </div>

      {error ? (
        <div className="mt-4 flex items-start gap-2 rounded-[24px] border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700" role="alert">
          <CircleAlert className="mt-0.5 h-4 w-4" aria-hidden="true" />
          <p>{error}</p>
        </div>
      ) : null}

      {ticket ? (
        <div className="mt-5 rounded-[28px] border border-zinc-200 bg-zinc-50 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-xl font-semibold text-zinc-950">{ticket.name}</h3>
                {status ? <StatusChip variant={status.variant}>{status.label}</StatusChip> : null}
                <StatusChip variant="neutral">{typeLabels[ticket.type] || ticket.type}</StatusChip>
              </div>
              <p className="text-sm text-zinc-600">{ticket.email}</p>
              <div className="grid gap-3 text-sm text-zinc-600 sm:grid-cols-2">
                <div className="rounded-2xl bg-white px-4 py-3">
                  <p className="font-medium text-zinc-950">Evento</p>
                  <p className="mt-1">{ticket.event.title}</p>
                  <p className="text-xs text-zinc-500">{ticket.event.venue}</p>
                </div>
                <div className="rounded-2xl bg-white px-4 py-3">
                  <p className="font-medium text-zinc-950">Codice</p>
                  <p className="mt-1 font-mono text-xs tracking-[0.24em] text-zinc-950">{ticket.qrCode}</p>
                  <p className="text-xs text-zinc-500">{formatPrice(ticket.price)}</p>
                </div>
              </div>
            </div>

            <div className="flex w-full max-w-xs flex-col gap-3 lg:items-end">
              {ticket.checkedAt ? (
                <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  <CircleCheckBig className="mt-0.5 h-4 w-4" aria-hidden="true" />
                  <p>
                    Check-in già effettuato il {new Date(ticket.checkedAt).toLocaleDateString("it-IT", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}.
                  </p>
                </div>
              ) : null}

              {canCheckIn ? (
                <button
                  type="button"
                  onClick={() => void handleCheckIn()}
                  disabled={checkInLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:bg-emerald-300"
                >
                  <TicketCheck className="h-4 w-4" aria-hidden="true" />
                  {checkInLoading ? "Registrazione..." : "Segna come entrato"}
                </button>
              ) : (
                <div className="flex items-start gap-2 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-600">
                  <Ticket className="mt-0.5 h-4 w-4" aria-hidden="true" />
                  <p>
                    {ticket.event.id !== eventId
                      ? "Il codice è valido ma appartiene a un altro evento."
                      : "Questo biglietto non richiede altre azioni operative."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
