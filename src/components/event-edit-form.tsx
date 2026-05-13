"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import type { EventRecord } from "@/lib/types";
import ImageUpload from "@/components/image-upload";

type EventEditFormProps = {
  event: EventRecord;
};

export default function EventEditForm({ event }: EventEditFormProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: event.title,
    description: event.description,
    startDate: new Date(event.startDate).toISOString().slice(0, 16),
    endDate: event.endDate ? new Date(event.endDate).toISOString().slice(0, 16) : "",
    venue: event.venue,
    address: event.address,
    city: event.city,
    category: event.category,
    price: event.price?.toString() || "",
    image: event.image,
    imageUrl: event.imageUrl || "",
    capacity: event.capacity?.toString() || "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch(`/api/events/${event.id}/edit`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          startDate: new Date(form.startDate).toISOString(),
          endDate: form.endDate ? new Date(form.endDate).toISOString() : undefined,
          venue: form.venue,
          address: form.address,
          city: form.city,
          category: form.category,
          price: form.price ? Number(form.price) : null,
          image: form.image,
          imageUrl: form.imageUrl || undefined,
          capacity: form.capacity ? Number(form.capacity) : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Errore nel salvataggio");

      setSuccess(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore imprevisto");
    } finally {
      setLoading(false);
    }
  }

  async function handleDuplicate() {
    setLoading(true);
    try {
      const res = await fetch(`/api/events/${event.id}/duplicate`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push(`/dashboard/events/${data.event.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore");
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel() {
    if (!confirm("Sei sicuro di voler cancellare questo evento? Tutti i partecipanti saranno notificati.")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/events/${event.id}/cancel`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push("/dashboard/events");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore");
    } finally {
      setLoading(false);
    }
  }

  const categoryOptions = [
    { value: "cultura", label: "Cultura" },
    { value: "musica", label: "Musica" },
    { value: "cibo", label: "Cibo & Vino" },
    { value: "sport", label: "Sport" },
    { value: "universita", label: "Università" },
    { value: "famiglia", label: "Famiglia" },
    { value: "tradizione", label: "Tradizione" },
    { value: "social", label: "Socialità" },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-[32px] border border-zinc-200 bg-white p-8 shadow-sm">
      <div className="grid gap-6 md:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Titolo</span>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          />
        </label>
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Categoria</span>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as EventRecord["category"] })}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          >
            {categoryOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="block space-y-2 text-sm font-medium text-zinc-700">
        <span>Descrizione</span>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={5}
          className="w-full rounded-3xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
        />
      </label>

      <div className="grid gap-6 md:grid-cols-4">
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Data e ora</span>
          <input
            type="datetime-local"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          />
        </label>
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Data e ora fine</span>
          <input
            type="datetime-local"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          />
        </label>
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Prezzo</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            placeholder="Gratis"
          />
        </label>
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Capienza</span>
          <input
            type="number"
            min="1"
            value={form.capacity}
            onChange={(e) => setForm({ ...form, capacity: e.target.value })}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            placeholder="Nessun limite"
          />
        </label>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Luogo</span>
          <input
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          />
        </label>
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Indirizzo</span>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          />
        </label>
      </div>

      <ImageUpload
        currentUrl={form.imageUrl || null}
        onUpload={(url) => setForm({ ...form, imageUrl: url })}
      />

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          ✓ Evento aggiornato con successo!
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-zinc-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleDuplicate}
            disabled={loading}
            className="rounded-full border border-zinc-200 px-5 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
          >
            📋 Duplica evento
          </button>
          <button
            type="button"
            onClick={handleCancel}
            disabled={loading}
            className="rounded-full border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            ❌ Cancella evento
          </button>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:bg-zinc-400"
        >
          {loading ? "Salvataggio..." : "Salva modifiche"}
        </button>
      </div>
    </form>
  );
}
