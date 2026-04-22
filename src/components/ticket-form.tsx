"use client";

import { type FormEvent, useState } from "react";

type TicketFormProps = {
  eventId: string;
  eventTitle: string;
  price: number | null;
};

export default function TicketForm({ eventId, eventTitle, price }: TicketFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [type, setType] = useState<"general" | "student" | "group">("general");
  const [loading, setLoading] = useState(false);
  const [ticket, setTicket] = useState<{ qrCode: string; price: number | null } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const displayPrice = price
    ? type === "student"
      ? Math.round(price * 0.8 * 100) / 100
      : price
    : 0;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (displayPrice > 0) {
        // Use checkout endpoint for paid events (may redirect to Stripe)
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventId,
            eventTitle,
            name,
            email,
            type,
            price: displayPrice,
          }),
        });
        const data = (await res.json()) as {
          checkoutUrl?: string;
          ticket?: { qrCode: string; price: number | null };
          error?: string;
        };
        if (!res.ok) throw new Error(data.error || "Errore.");

        if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
          return;
        }
        if (data.ticket) {
          setTicket(data.ticket);
        }
      } else {
        // Free event — use direct ticket creation
        const res = await fetch("/api/tickets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "create", eventId, name, email, type }),
        });
        const data = (await res.json()) as { ticket?: { qrCode: string; price: number | null }; error?: string };
        if (!res.ok || !data.ticket) throw new Error(data.error || "Errore.");
        setTicket(data.ticket);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore.");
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
    <form onSubmit={handleSubmit} className="space-y-5 rounded-[28px] border border-zinc-200 bg-white p-8 shadow-sm">
      <h3 className="text-xl font-semibold text-zinc-950">Prenota il tuo posto</h3>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-2 text-sm font-medium text-zinc-700">
          <span>Nome</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          />
        </label>
        <label className="block space-y-2 text-sm font-medium text-zinc-700">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          />
        </label>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-zinc-700">Tipo biglietto</p>
        <div className="flex gap-3">
          {(["general", "student", "group"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                type === t ? "bg-zinc-950 text-white" : "border border-zinc-300 bg-white text-zinc-700"
              }`}
            >
              {t === "general" ? "Intero" : t === "student" ? "Studente (-20%)" : "Gruppo"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-zinc-200 pt-4">
        <div>
          <p className="text-lg font-semibold text-zinc-950">
            {displayPrice > 0 ? `€ ${displayPrice}` : "Gratis"}
          </p>
          {displayPrice > 0 && (
            <p className="text-xs text-zinc-500">Pagamento sicuro con Stripe</p>
          )}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-800 disabled:bg-zinc-400"
        >
          {loading
            ? "Elaborazione..."
            : displayPrice > 0
              ? "Acquista ora"
              : "Prenota ora"}
        </button>
      </div>

      {error && (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}
    </form>
  );
}
