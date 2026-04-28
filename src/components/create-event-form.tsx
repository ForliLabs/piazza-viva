"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useMemo, useState } from "react";
import ImageUpload from "@/components/image-upload";

type FormState = {
  titolo: string;
  descrizione: string;
  dataOra: string;
  luogo: string;
  indirizzo: string;
  categoria:
    | "cultura"
    | "musica"
    | "cibo"
    | "sport"
    | "universita"
    | "famiglia"
    | "tradizione"
    | "social";
  prezzo: string;
  immagine: string;
  imageUrl: string;
  capacity: string;
};

const initialState: FormState = {
  titolo: "",
  descrizione: "",
  dataOra: "",
  luogo: "",
  indirizzo: "",
  categoria: "cultura",
  prezzo: "",
  immagine: "",
  imageUrl: "",
  capacity: "",
};

const categoryOptions = [
  { value: "cultura", label: "Cultura" },
  { value: "musica", label: "Musica" },
  { value: "cibo", label: "Cibo & Vino" },
  { value: "sport", label: "Sport" },
  { value: "universita", label: "Università" },
  { value: "famiglia", label: "Famiglia" },
  { value: "tradizione", label: "Tradizione" },
  { value: "social", label: "Socialità" },
] as const;

export default function CreateEventForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initialState);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isValid = useMemo(() => {
    return (
      form.titolo.trim().length >= 4 &&
      form.descrizione.trim().length >= 20 &&
      form.dataOra &&
      form.luogo.trim().length >= 3 &&
      form.indirizzo.trim().length >= 4
    );
  }, [form]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!isValid) {
      setError("Completa tutti i campi obbligatori prima di pubblicare l'evento.");
      return;
    }

    if (form.prezzo && Number(form.prezzo) < 0) {
      setError("Il prezzo non può essere negativo.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: form.titolo,
          description: form.descrizione,
          startDate: new Date(form.dataOra).toISOString(),
          venue: form.luogo,
          address: form.indirizzo,
          category: form.categoria,
          price: form.prezzo ? Number(form.prezzo) : null,
          image: form.immagine,
          imageUrl: form.imageUrl || undefined,
          capacity: form.capacity ? Number(form.capacity) : undefined,
          organizer: "Community PiazzaViva",
          organizerInfo:
            "Evento inviato tramite il form di pubblicazione di PiazzaViva.",
        }),
      });

      const payload = (await response.json()) as { error?: string; event?: { id: string } };

      if (!response.ok || !payload.event) {
        throw new Error(payload.error || "Non siamo riusciti a pubblicare l'evento.");
      }

      setForm(initialState);
      router.push(`/events/${payload.event.id}`);
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Si è verificato un errore imprevisto.",
      );
    } finally {
      setLoading(false);
    }
  }

  function updateField<Key extends keyof FormState>(key: Key, value: FormState[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-[32px] border border-zinc-200 bg-white p-8 shadow-sm">
      <div className="grid gap-6 md:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Titolo</span>
          <input
            value={form.titolo}
            onChange={(event) => updateField("titolo", event.target.value)}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            placeholder="Es. Jam session in piazza"
          />
        </label>

        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Categoria</span>
          <select
            value={form.categoria}
            onChange={(event) =>
              updateField("categoria", event.target.value as FormState["categoria"])
            }
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          >
            {categoryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block space-y-2 text-sm font-medium text-zinc-700">
        <span>Descrizione</span>
        <textarea
          value={form.descrizione}
          onChange={(event) => updateField("descrizione", event.target.value)}
          rows={5}
          className="w-full rounded-3xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          placeholder="Racconta atmosfera, ospiti, pubblico ideale e cosa rende speciale l'evento."
        />
      </label>

      <div className="grid gap-6 md:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Data e ora</span>
          <input
            type="datetime-local"
            value={form.dataOra}
            onChange={(event) => updateField("dataOra", event.target.value)}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          />
        </label>

        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Prezzo</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.prezzo}
            onChange={(event) => updateField("prezzo", event.target.value)}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            placeholder="Lascia vuoto per evento gratuito"
          />
        </label>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Luogo</span>
          <input
            value={form.luogo}
            onChange={(event) => updateField("luogo", event.target.value)}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            placeholder="Es. Piazza Saffi"
          />
        </label>

        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Capienza massima</span>
          <input
            type="number"
            min="1"
            value={form.capacity}
            onChange={(event) => updateField("capacity", event.target.value)}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            placeholder="Lascia vuoto per nessun limite"
          />
        </label>
      </div>

      <ImageUpload
        currentUrl={form.imageUrl || null}
        onUpload={(url) => updateField("imageUrl", url)}
      />

      <label className="block space-y-2 text-sm font-medium text-zinc-700">
        <span>Nota visiva (se nessuna immagine)</span>
        <input
          value={form.immagine}
          onChange={(event) => updateField("immagine", event.target.value)}
          className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          placeholder="Breve descrizione visiva dell'evento"
        />
      </label>

      <label className="block space-y-2 text-sm font-medium text-zinc-700">
        <span>Indirizzo / punto di ritrovo</span>
        <input
          value={form.indirizzo}
          onChange={(event) => updateField("indirizzo", event.target.value)}
          className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          placeholder="Via, piazza o riferimento utile per raggiungere l'evento"
        />
      </label>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 border-t border-zinc-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-500">
          Gli eventi pubblicati vengono salvati in memoria per questa demo.
        </p>
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
        >
          {loading ? "Pubblicazione in corso..." : "Pubblica evento"}
        </button>
      </div>
    </form>
  );
}
