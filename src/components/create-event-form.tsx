"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useMemo, useState } from "react";

import ImageUpload from "@/components/image-upload";
import RecurrenceSettings, {
  buildRecurrencePayload,
  createRecurrenceState,
  validateRecurrenceState,
} from "@/components/recurrence-settings";
import { useToast } from "@/components/toast";

type FormState = {
  titolo: string;
  descrizione: string;
  dataOra: string;
  dataOraFine: string;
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

type FieldErrors = Partial<Record<keyof FormState, string>>;

const initialState: FormState = {
  titolo: "",
  descrizione: "",
  dataOra: "",
  dataOraFine: "",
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

function validate(form: FormState): FieldErrors {
  const errors: FieldErrors = {};

  if (form.titolo.trim().length < 4) {
    errors.titolo = "Inserisci un titolo di almeno 4 caratteri.";
  }

  if (form.descrizione.trim().length < 20) {
    errors.descrizione = "Aggiungi una descrizione di almeno 20 caratteri.";
  }

  if (!form.dataOra) {
    errors.dataOra = "Seleziona data e ora dell’evento.";
  }

  if (form.dataOraFine && form.dataOra && new Date(form.dataOraFine) <= new Date(form.dataOra)) {
    errors.dataOraFine = "La fine deve essere successiva all’inizio.";
  }

  if (form.luogo.trim().length < 3) {
    errors.luogo = "Inserisci il nome del luogo o venue.";
  }

  if (form.indirizzo.trim().length < 4) {
    errors.indirizzo = "Specifica un indirizzo o punto di ritrovo utile.";
  }

  if (form.prezzo && Number(form.prezzo) < 0) {
    errors.prezzo = "Il prezzo non può essere negativo.";
  }

  if (form.capacity && Number(form.capacity) < 1) {
    errors.capacity = "La capienza deve essere almeno 1.";
  }

  return errors;
}

export default function CreateEventForm() {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState<FormState>(initialState);
  const [recurrence, setRecurrence] = useState(() => createRecurrenceState());
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  const recurrenceError = validateRecurrenceState(recurrence);
  const isValid = useMemo(
    () => Object.keys(validate(form)).length === 0 && !recurrenceError,
    [form, recurrenceError],
  );

  function updateField<Key extends keyof FormState>(key: Key, value: FormState[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
  }

  function updateRecurrence<Key extends keyof ReturnType<typeof createRecurrenceState>>(
    key: Key,
    value: ReturnType<typeof createRecurrenceState>[Key],
  ) {
    setRecurrence((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(form);
    const recurrencePayload = buildRecurrencePayload(recurrence);
    setFieldErrors(nextErrors);
    setError(null);

    if (Object.keys(nextErrors).length > 0) {
      setError("Controlla i campi evidenziati prima di pubblicare l'evento.");
      return;
    }

    if (recurrence.enabled && (!recurrencePayload || recurrenceError)) {
      setError(recurrenceError || "Completa i dettagli della serie ricorrente.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.titolo,
          description: form.descrizione,
          startDate: new Date(form.dataOra).toISOString(),
          endDate: form.dataOraFine ? new Date(form.dataOraFine).toISOString() : undefined,
          venue: form.luogo,
          address: form.indirizzo,
          category: form.categoria,
          price: form.prezzo ? Number(form.prezzo) : null,
          image: form.immagine,
          imageUrl: form.imageUrl || undefined,
          capacity: form.capacity ? Number(form.capacity) : undefined,
          ...recurrencePayload,
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        event?: { id: string };
        series?: { id: string; count: number } | null;
      };
      if (!response.ok || !payload.event) {
        throw new Error(payload.error || "Non siamo riusciti a pubblicare l'evento.");
      }

      setForm(initialState);
      setRecurrence(createRecurrenceState());
      toast.success(
        payload.series
          ? `Serie pubblicata con ${payload.series.count} date.`
          : "Evento pubblicato con successo.",
      );
      router.push(`/events/${payload.event.id}`);
      router.refresh();
    } catch (submissionError) {
      const message =
        submissionError instanceof Error
          ? submissionError.message
          : "Si è verificato un errore imprevisto.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-[32px] border border-zinc-200 bg-white p-8 shadow-sm" noValidate>
      <div className="rounded-[24px] bg-zinc-50 p-5 text-sm leading-6 text-zinc-600">
        <p className="font-semibold text-zinc-950">Cosa succede dopo?</p>
        <p className="mt-2">
          Inserisci i dettagli principali, aggiungi un&apos;immagine o una nota visiva e pubblica. Se vuoi, puoi trasformare subito l&apos;evento in una serie ricorrente pronta per dashboard e pagina dettaglio.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-zinc-700" htmlFor="event-title">
          <span>Titolo *</span>
          <input
            id="event-title"
            value={form.titolo}
            onChange={(event) => updateField("titolo", event.target.value)}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            placeholder="Es. Jam session in piazza"
            aria-invalid={!!fieldErrors.titolo}
            aria-describedby={fieldErrors.titolo ? "event-title-error" : undefined}
          />
          {fieldErrors.titolo ? <p id="event-title-error" className="text-sm text-red-600">{fieldErrors.titolo}</p> : null}
        </label>

        <label className="space-y-2 text-sm font-medium text-zinc-700" htmlFor="event-category">
          <span>Categoria *</span>
          <select
            id="event-category"
            value={form.categoria}
            onChange={(event) => updateField("categoria", event.target.value as FormState["categoria"])}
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

      <label className="block space-y-2 text-sm font-medium text-zinc-700" htmlFor="event-description">
        <span>Descrizione *</span>
        <textarea
          id="event-description"
          value={form.descrizione}
          onChange={(event) => updateField("descrizione", event.target.value)}
          rows={5}
          className="w-full rounded-3xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          placeholder="Racconta atmosfera, ospiti, pubblico ideale e cosa rende speciale l'evento."
          aria-invalid={!!fieldErrors.descrizione}
          aria-describedby={fieldErrors.descrizione ? "event-description-error" : "event-description-help"}
        />
        <p id="event-description-help" className="text-xs text-zinc-500">
          Inserisci informazioni utili per capire subito perché vale la pena partecipare.
        </p>
        {fieldErrors.descrizione ? <p id="event-description-error" className="text-sm text-red-600">{fieldErrors.descrizione}</p> : null}
      </label>

      <div className="grid gap-6 md:grid-cols-3">
        <label className="space-y-2 text-sm font-medium text-zinc-700" htmlFor="event-date-time">
          <span>Data e ora *</span>
          <input
            id="event-date-time"
            type="datetime-local"
            value={form.dataOra}
            onChange={(event) => updateField("dataOra", event.target.value)}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            aria-invalid={!!fieldErrors.dataOra}
            aria-describedby={fieldErrors.dataOra ? "event-date-error" : undefined}
          />
          {fieldErrors.dataOra ? <p id="event-date-error" className="text-sm text-red-600">{fieldErrors.dataOra}</p> : null}
        </label>

        <label className="space-y-2 text-sm font-medium text-zinc-700" htmlFor="event-end-date-time">
          <span>Data e ora fine</span>
          <input
            id="event-end-date-time"
            type="datetime-local"
            value={form.dataOraFine}
            onChange={(event) => updateField("dataOraFine", event.target.value)}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            aria-invalid={!!fieldErrors.dataOraFine}
            aria-describedby={fieldErrors.dataOraFine ? "event-end-date-error" : "event-end-date-help"}
          />
          <p id="event-end-date-help" className="text-xs text-zinc-500">
            Facoltativa, ma utile per calendario e promemoria corretti.
          </p>
          {fieldErrors.dataOraFine ? <p id="event-end-date-error" className="text-sm text-red-600">{fieldErrors.dataOraFine}</p> : null}
        </label>

        <label className="space-y-2 text-sm font-medium text-zinc-700" htmlFor="event-price">
          <span>Prezzo</span>
          <input
            id="event-price"
            type="number"
            min="0"
            step="0.01"
            value={form.prezzo}
            onChange={(event) => updateField("prezzo", event.target.value)}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            placeholder="Lascia vuoto per evento gratuito"
            aria-invalid={!!fieldErrors.prezzo}
            aria-describedby={fieldErrors.prezzo ? "event-price-error" : undefined}
          />
          {fieldErrors.prezzo ? <p id="event-price-error" className="text-sm text-red-600">{fieldErrors.prezzo}</p> : null}
        </label>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-zinc-700" htmlFor="event-venue">
          <span>Luogo *</span>
          <input
            id="event-venue"
            value={form.luogo}
            onChange={(event) => updateField("luogo", event.target.value)}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            placeholder="Es. Piazza Saffi"
            aria-invalid={!!fieldErrors.luogo}
            aria-describedby={fieldErrors.luogo ? "event-venue-error" : undefined}
          />
          {fieldErrors.luogo ? <p id="event-venue-error" className="text-sm text-red-600">{fieldErrors.luogo}</p> : null}
        </label>

        <label className="space-y-2 text-sm font-medium text-zinc-700" htmlFor="event-capacity">
          <span>Capienza massima</span>
          <input
            id="event-capacity"
            type="number"
            min="1"
            value={form.capacity}
            onChange={(event) => updateField("capacity", event.target.value)}
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            placeholder="Lascia vuoto per nessun limite"
            aria-invalid={!!fieldErrors.capacity}
            aria-describedby={fieldErrors.capacity ? "event-capacity-error" : undefined}
          />
          {fieldErrors.capacity ? <p id="event-capacity-error" className="text-sm text-red-600">{fieldErrors.capacity}</p> : null}
        </label>
      </div>

      <label className="block space-y-2 text-sm font-medium text-zinc-700" htmlFor="event-address">
        <span>Indirizzo / punto di ritrovo *</span>
        <input
          id="event-address"
          value={form.indirizzo}
          onChange={(event) => updateField("indirizzo", event.target.value)}
          className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          placeholder="Via, piazza o riferimento utile per raggiungere l'evento"
          aria-invalid={!!fieldErrors.indirizzo}
          aria-describedby={fieldErrors.indirizzo ? "event-address-error" : undefined}
        />
        {fieldErrors.indirizzo ? <p id="event-address-error" className="text-sm text-red-600">{fieldErrors.indirizzo}</p> : null}
      </label>

      <RecurrenceSettings
        value={recurrence}
        onChange={updateRecurrence}
        startDate={form.dataOra}
        endDate={form.dataOraFine}
        helperText="La prima data rimane quella che stai pubblicando ora: le successive verranno create automaticamente in base alla cadenza scelta."
      />

      <ImageUpload currentUrl={form.imageUrl || null} onUpload={(url) => updateField("imageUrl", url)} />

      <label className="block space-y-2 text-sm font-medium text-zinc-700" htmlFor="event-visual-note">
        <span>Nota visiva (se nessuna immagine)</span>
        <input
          id="event-visual-note"
          value={form.immagine}
          onChange={(event) => updateField("immagine", event.target.value)}
          className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          placeholder="Breve descrizione visiva dell’evento"
        />
      </label>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 border-t border-zinc-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-500">
          Gli eventi pubblicati vengono salvati in memoria per questa demo.
        </p>
        <button
          type="submit"
          disabled={loading || !isValid}
          className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
        >
          {loading ? "Pubblicazione in corso..." : recurrence.enabled ? "Crea serie" : "Pubblica evento"}
        </button>
      </div>
    </form>
  );
}
