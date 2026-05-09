"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useMemo, useState } from "react";
import { useToast } from "@/components/toast";

type TicketFormProps = {
  eventId: string;
  eventTitle: string;
  price: number | null;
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

export default function TicketForm({ eventId, eventTitle, price }: TicketFormProps) {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [type, setType] = useState<"general" | "student" | "group">("general");
  const [loading, setLoading] = useState(false);
  const [ticket, setTicket] = useState<{ qrCode: string; price: number | null } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const displayPrice = price
    ? type === "student"
      ? Math.round(price * 0.8 * 100) / 100
      : price
    : 0;

  const isValid = useMemo(
    () => Object.keys(validate(name, email)).length === 0,
    [email, name],
  );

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
          ticket?: { qrCode: string; price: number | null };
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
          setTicket(data.ticket);
          toast.success("Biglietto confermato.");
        }
      } else {
        const response = await fetch("/api/tickets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "create", eventId, name, email, type }),
        });
        const data = (await response.json()) as {
          ticket?: { qrCode: string; price: number | null };
          error?: string;
        };
        if (!response.ok || !data.ticket) {
          throw new Error(data.error || "Errore durante la prenotazione.");
        }
        setTicket(data.ticket);
        toast.success("Posto prenotato con successo.");
      }
    } catch (submissionError) {
      const message =
        submissionError instanceof Error ? submissionError.message : "Errore durante la prenotazione.";
      setError(message);
      toast.error(message);
      if (message.toLowerCase().includes("autorizzato")) {
        router.push("/auth/login");
      }
    } finally {
      setLoading(false);
    }
  }

  if (ticket) {
    return (
      <div className="space-y-6 rounded-[28px] border border-emerald-200 bg-emerald-50 p-8 text-center">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Prenotazione confermata!</p>
          <h3 className="text-2xl font-semibold text-zinc-950">{eventTitle}</h3>
        </div>
        <div className="mx-auto w-fit rounded-2xl border-2 border-dashed border-emerald-300 bg-white p-6">
          <p className="font-mono text-2xl font-bold tracking-widest text-zinc-950">{ticket.qrCode}</p>
          <p className="mt-2 text-xs text-zinc-500">Mostra questo codice all&apos;ingresso</p>
        </div>
        <p className="text-sm text-zinc-600">
          {ticket.price ? `Prezzo: €${ticket.price}` : "Ingresso gratuito"}
        </p>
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
      </div>

      <div className="flex flex-col gap-4 border-t border-zinc-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-lg font-semibold text-zinc-950">{displayPrice > 0 ? `€ ${displayPrice}` : "Gratis"}</p>
          <p className="text-xs text-zinc-500">
            {displayPrice > 0 ? "Pagamento sicuro con Stripe" : "Prenotazione immediata, senza passaggi aggiuntivi"}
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
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      ) : null}
    </form>
  );
}
