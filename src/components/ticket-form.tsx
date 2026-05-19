"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useMemo, useState } from "react";
import QRCode from "qrcode";
import { useToast } from "@/components/toast";

type TicketFormProps = {
  eventId: string;
  eventTitle: string;
  price: number | null;
  isPastEvent?: boolean;
};

type TicketReceipt = {
  qrCode: string;
  price: number | null;
  qrImageUrl?: string;
};

type FieldErrors = {
  name?: string;
  email?: string;
};

function validate(name: string, email: string) {
  const errors: FieldErrors = {};

  if (name.trim().length < 2) {
    errors.name = "Inserisci il nome del partecipante.";
  }

  if (!email.trim() || !email.includes("@")) {
    errors.email = "Inserisci un indirizzo email valido per il biglietto.";
  }

  return errors;
}

async function hydrateTicketReceipt(ticket: TicketReceipt): Promise<TicketReceipt> {
  try {
    const qrImageUrl = await QRCode.toDataURL(ticket.qrCode, {
      margin: 1,
      width: 224,
      color: {
        dark: "#111827",
        light: "#FFFFFF",
      },
    });

    return { ...ticket, qrImageUrl };
  } catch {
    return ticket;
  }
}

export default function TicketForm({ eventId, eventTitle, price, isPastEvent = false }: TicketFormProps) {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [type, setType] = useState<"general" | "student" | "group">("general");
  const [loading, setLoading] = useState(false);
  const [ticket, setTicket] = useState<TicketReceipt | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const displayPrice = price
    ? type === "student"
      ? Math.round(price * 0.8 * 100) / 100
      : price
    : 0;
  const selectedTicketLabel =
    type === "general" ? "Intero" : type === "student" ? "Studente (-20%)" : "Gruppo";

  const isValid = useMemo(
    () => Object.keys(validate(name, email)).length === 0,
    [email, name],
  );

  async function handleCopyCode() {
    if (!ticket) return;
    try {
      await navigator.clipboard.writeText(ticket.qrCode);
      toast.success("Codice biglietto copiato.");
    } catch {
      toast.error("Impossibile copiare il codice. Prova manualmente.");
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = validate(name, email);
    setFieldErrors(nextErrors);
    setError(null);

    if (Object.keys(nextErrors).length > 0) {
      setError("Controlla i dati del partecipante prima di continuare.");
      return;
    }

    setLoading(true);

    try {
      if (displayPrice > 0) {
        const response = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ eventId, eventTitle, name, email, type, price: displayPrice }),
        });
        const data = (await response.json()) as {
          checkoutUrl?: string;
          ticket?: TicketReceipt;
          error?: string;
        };
        if (!response.ok) {
          throw new Error(data.error || "Errore durante l'avvio del checkout.");
        }

        if (data.checkoutUrl) {
          toast.info("Reindirizzamento al checkout sicuro...");
          window.location.href = data.checkoutUrl;
          return;
        }

        if (data.ticket) {
          setTicket(await hydrateTicketReceipt(data.ticket));
          toast.success("Biglietto confermato.");
        }
      } else {
        const response = await fetch("/api/tickets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "create", eventId, name, email, type }),
        });
        const data = (await response.json()) as {
          ticket?: TicketReceipt;
          error?: string;
        };
        if (!response.ok || !data.ticket) {
          throw new Error(data.error || "Errore durante la prenotazione.");
        }
        setTicket(await hydrateTicketReceipt(data.ticket));
        toast.success("Posto prenotato con successo.");
      }
    } catch (submissionError) {
      const message =
        submissionError instanceof Error ? submissionError.message : "Errore durante la prenotazione.";
      setError(message);
      if (message.toLowerCase().includes("al completo")) {
        toast.warning("I posti disponibili sono terminati. Aggiorniamo la pagina per mostrarti le alternative.");
        router.refresh();
      } else {
        toast.error(message);
      }
      if (message.toLowerCase().includes("autorizzato")) {
        router.push("/auth/login");
      }
    } finally {
      setLoading(false);
    }
  }

  if (isPastEvent) {
    return (
      <div className="space-y-4 rounded-[28px] border border-zinc-200 bg-zinc-50 p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-200 text-zinc-500 text-xl">
          ✓
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-semibold text-zinc-950">Evento concluso</h3>
          <p className="text-sm text-zinc-600">
            La prenotazione non è più disponibile. Consulta gli eventi in programma per i prossimi appuntamenti.
          </p>
        </div>
        <Link
          href="/events"
          className="inline-block rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-100"
        >
          Scopri i prossimi eventi
        </Link>
      </div>
    );
  }

  if (ticket) {
    return (
      <div className="space-y-6 rounded-[28px] border border-emerald-200 bg-emerald-50 p-8 text-center">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Prenotazione confermata!</p>
          <h3 className="text-2xl font-semibold text-zinc-950">{eventTitle}</h3>
          <p className="text-sm text-zinc-600">Biglietto selezionato: {selectedTicketLabel}</p>
        </div>
        <div className="mx-auto w-fit rounded-2xl border-2 border-dashed border-emerald-300 bg-white p-6">
          {ticket.qrImageUrl ? (
            <Image
              src={ticket.qrImageUrl}
              alt={`QR code per ${eventTitle}`}
              width={192}
              height={192}
              unoptimized
              className="mx-auto rounded-xl"
            />
          ) : null}
          <p className="mt-4 font-mono text-sm font-bold tracking-[0.3em] text-zinc-950">{ticket.qrCode}</p>
          <p className="mt-2 text-xs text-zinc-500">Mostra questo QR o il codice all&apos;ingresso</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleCopyCode}
            className="rounded-full border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            Copia codice
          </button>
          <button
            type="button"
            onClick={() => setTicket(null)}
            className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
          >
            Prenota un altro posto
          </button>
        </div>
        <div className="space-y-1 text-sm text-zinc-600">
          <p>{ticket.price ? `Prezzo: €${ticket.price}` : "Ingresso gratuito"}</p>
          {type === "student" ? (
            <p className="text-xs text-zinc-500">Porta con te un documento studente valido per la verifica all&apos;ingresso.</p>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-[28px] border border-zinc-200 bg-white p-8 shadow-sm" noValidate>
      <div className="space-y-2">
        <h3 className="text-xl font-semibold text-zinc-950">Prenota il tuo posto</h3>
        <p className="text-sm text-zinc-600">
          Inserisci i dati del partecipante: riceverai codice e conferma direttamente sul momento.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-2 text-sm font-medium text-zinc-700" htmlFor="ticket-name">
          <span>Nome</span>
          <input
            id="ticket-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setFieldErrors((current) => ({ ...current, name: undefined }));
            }}
            required
            aria-invalid={!!fieldErrors.name}
            aria-describedby={fieldErrors.name ? "ticket-name-error" : undefined}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          />
          {fieldErrors.name ? <p id="ticket-name-error" className="text-sm text-red-600">{fieldErrors.name}</p> : null}
        </label>
        <label className="block space-y-2 text-sm font-medium text-zinc-700" htmlFor="ticket-email">
          <span>Email</span>
          <input
            id="ticket-email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setFieldErrors((current) => ({ ...current, email: undefined }));
            }}
            required
            aria-invalid={!!fieldErrors.email}
            aria-describedby={fieldErrors.email ? "ticket-email-error" : undefined}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          />
          {fieldErrors.email ? <p id="ticket-email-error" className="text-sm text-red-600">{fieldErrors.email}</p> : null}
        </label>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-zinc-700">Tipo biglietto</p>
        <div className="flex flex-wrap gap-3">
          {(["general", "student", "group"] as const).map((ticketType) => (
            <button
              key={ticketType}
              type="button"
              onClick={() => setType(ticketType)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                type === ticketType
                  ? "bg-zinc-950 text-white"
                  : "border border-zinc-300 bg-white text-zinc-700"
              }`}
            >
              {ticketType === "general"
                ? "Intero"
                : ticketType === "student"
                  ? "Studente (-20%)"
                  : "Gruppo"}
            </button>
          ))}
        </div>
        <p className="text-xs leading-6 text-zinc-500">
          {type === "student"
            ? "Lo sconto studenti viene verificato lato server e potrà essere richiesto anche all'ingresso."
            : type === "group"
              ? "Perfetto per prenotazioni condivise: riceverai comunque un codice univoco da mostrare all'ingresso."
              : "Seleziona il tipo corretto per vedere subito il totale aggiornato."}
        </p>
      </div>

      <div className="flex flex-col gap-4 border-t border-zinc-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-lg font-semibold text-zinc-950">{displayPrice > 0 ? `€ ${displayPrice}` : "Gratis"}</p>
          <p className="text-xs text-zinc-500">
            {displayPrice > 0 ? `Totale ${selectedTicketLabel.toLowerCase()} · pagamento sicuro con Stripe` : "Prenotazione immediata, senza passaggi aggiuntivi"}
          </p>
        </div>
        <button
          type="submit"
          disabled={loading || !isValid}
          className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:bg-zinc-400"
        >
          {loading ? "Elaborazione..." : displayPrice > 0 ? "Acquista ora" : "Prenota ora"}
        </button>
      </div>

      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>
      ) : null}
    </form>
  );
}
