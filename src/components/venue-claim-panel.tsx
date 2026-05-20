"use client";

import { type FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ImageUpload from "@/components/image-upload";
import { useToast } from "@/components/toast";

type VenueClaimPanelProps = {
  venueId: string;
  venueName: string;
  claimStatus: string;
  claimedById?: string | null;
  claimedByName?: string | null;
  currentUserId?: string | null;
  currentUserRole?: string | null;
  initialDescription?: string | null;
  initialCapacity?: number | null;
  initialAccessibility?: string | null;
  initialPhotos?: string | null;
  initialAvailability?: string | null;
};

const accessibilityOptions = [
  { key: "wheelchair", label: "Accessibile in carrozzina" },
  { key: "parking", label: "Parcheggio vicino" },
  { key: "outdoor", label: "Area outdoor" },
  { key: "backstage", label: "Backstage / carico-scarico" },
  { key: "soundproof", label: "Trattamento acustico" },
] as const;

const availabilityDays = [
  { key: "lun", label: "Lunedì" },
  { key: "mar", label: "Martedì" },
  { key: "mer", label: "Mercoledì" },
  { key: "gio", label: "Giovedì" },
  { key: "ven", label: "Venerdì" },
  { key: "sab", label: "Sabato" },
  { key: "dom", label: "Domenica" },
] as const;

function parseJsonRecord(value?: string | null) {
  if (!value) return {} as Record<string, boolean>;
  try {
    return JSON.parse(value) as Record<string, boolean>;
  } catch {
    return {} as Record<string, boolean>;
  }
}

function parseAvailability(value?: string | null) {
  if (!value) return {} as Record<string, string[]>;
  try {
    return JSON.parse(value) as Record<string, string[]>;
  } catch {
    return {} as Record<string, string[]>;
  }
}

function parsePhotoList(value?: string | null) {
  if (!value) return [] as string[];
  try {
    return JSON.parse(value) as string[];
  } catch {
    return [] as string[];
  }
}

export default function VenueClaimPanel({
  venueId,
  venueName,
  claimStatus,
  claimedById,
  claimedByName,
  currentUserId,
  currentUserRole,
  initialDescription,
  initialCapacity,
  initialAccessibility,
  initialPhotos,
  initialAvailability,
}: VenueClaimPanelProps) {
  const router = useRouter();
  const toast = useToast();
  const [pendingClaim, setPendingClaim] = useState(false);
  const [saving, setSaving] = useState(false);
  const [description, setDescription] = useState(initialDescription || "");
  const [capacity, setCapacity] = useState(initialCapacity ? String(initialCapacity) : "");
  const [galleryUrls, setGalleryUrls] = useState(parsePhotoList(initialPhotos).join("\n"));
  const [uploadBufferUrl, setUploadBufferUrl] = useState("");
  const [accessibility, setAccessibility] = useState<Record<string, boolean>>(
    parseJsonRecord(initialAccessibility),
  );
  const [availability, setAvailability] = useState<Record<string, string>>(() => {
    const parsed = parseAvailability(initialAvailability);
    return Object.fromEntries(
      availabilityDays.map((day) => [day.key, (parsed[day.key] || []).join(", ")]),
    );
  });

  const canClaim =
    Boolean(currentUserId) &&
    (currentUserRole === "organizer" || currentUserRole === "admin") &&
    claimStatus === "unclaimed";
  const canManage =
    Boolean(currentUserId) &&
    (currentUserRole === "admin" || (claimStatus === "approved" && claimedById === currentUserId));
  const isPendingOwner = claimStatus === "pending" && claimedById === currentUserId;
  const isClaimedBySomeoneElse = claimStatus === "approved" && claimedById !== currentUserId;

  useEffect(() => {
    if (uploadBufferUrl && !galleryUrls.includes(uploadBufferUrl)) {
      setGalleryUrls((current) => (current.trim() ? `${current}\n${uploadBufferUrl}` : uploadBufferUrl));
      setUploadBufferUrl("");
    }
  }, [galleryUrls, uploadBufferUrl]);

  async function handleClaim() {
    if (!canClaim || pendingClaim) {
      return;
    }

    setPendingClaim(true);
    try {
      const response = await fetch("/api/venues/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ venueId }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Impossibile inviare la richiesta di claim.");
      }
      toast.success(`Richiesta di gestione inviata per ${venueName}.`);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Impossibile inviare la richiesta di claim.",
      );
    } finally {
      setPendingClaim(false);
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canManage || saving) {
      return;
    }

    setSaving(true);
    try {
      const detailsResponse = await fetch(`/api/venues/${venueId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: description.trim() || undefined,
          capacity: capacity ? Number(capacity) : null,
          accessibility: JSON.stringify(accessibility),
          photos: JSON.stringify(
            galleryUrls
              .split("\n")
              .map((value) => value.trim())
              .filter(Boolean),
          ),
        }),
      });
      const detailsPayload = (await detailsResponse.json()) as { error?: string };
      if (!detailsResponse.ok) {
        throw new Error(detailsPayload.error || "Impossibile aggiornare i dettagli del venue.");
      }

      const availabilityResponse = await fetch(`/api/venues/${venueId}/availability`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          availability: JSON.stringify(
            Object.fromEntries(
              availabilityDays.map((day) => [
                day.key,
                availability[day.key]
                  ?.split(",")
                  .map((slot) => slot.trim())
                  .filter(Boolean) || [],
              ]),
            ),
          ),
        }),
      });
      const availabilityPayload = (await availabilityResponse.json()) as { error?: string };
      if (!availabilityResponse.ok) {
        throw new Error(availabilityPayload.error || "Impossibile aggiornare la disponibilità del venue.");
      }

      toast.success("Scheda venue aggiornata.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Impossibile aggiornare il venue.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-zinc-950">Gestione venue</h2>
          <p className="mt-2 text-sm text-zinc-600">
            Rivendica questo spazio oppure aggiorna disponibilità, capienza e materiali utili se sei già il referente approvato.
          </p>
        </div>
        <span className={`rounded-full px-4 py-2 text-xs font-semibold ${
          claimStatus === "approved"
            ? "bg-emerald-50 text-emerald-700"
            : claimStatus === "pending"
              ? "bg-amber-50 text-amber-700"
              : "bg-zinc-100 text-zinc-600"
        }`}>
          {claimStatus === "approved"
            ? "Venue rivendicato"
            : claimStatus === "pending"
              ? "Claim in revisione"
              : "Claim disponibile"}
        </span>
      </div>

      {canClaim ? (
        <div className="mt-5 rounded-[24px] border border-zinc-200 bg-zinc-50 p-5">
          <p className="text-sm text-zinc-600">
            Se organizzi qui in modo continuativo, puoi chiedere il claim per aggiornare descrizione, disponibilità e materiali del venue.
          </p>
          <button
            type="button"
            onClick={() => void handleClaim()}
            disabled={pendingClaim}
            className="mt-4 rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:bg-zinc-400"
          >
            {pendingClaim ? "Invio richiesta..." : "Richiedi gestione venue"}
          </button>
        </div>
      ) : null}

      {!currentUserId ? (
        <div className="mt-5 rounded-[24px] border border-dashed border-zinc-300 px-5 py-5 text-sm text-zinc-600">
          <Link href="/auth/login" className="font-semibold text-rose-700 underline underline-offset-2">
            Accedi
          </Link>{" "}
          per inviare un claim o gestire la scheda del venue.
        </div>
      ) : null}

      {currentUserId && currentUserRole !== "organizer" && currentUserRole !== "admin" ? (
        <div className="mt-5 rounded-[24px] border border-zinc-200 bg-zinc-50 px-5 py-5 text-sm text-zinc-600">
          La gestione venue è disponibile per organizzatori e admin. Se stai iniziando ora, completa prima il percorso organizer.
        </div>
      ) : null}

      {isPendingOwner ? (
        <div className="mt-5 rounded-[24px] border border-amber-200 bg-amber-50 px-5 py-5 text-sm text-amber-900">
          La tua richiesta di claim è in revisione. Nel frattempo puoi preparare la verifica organizzatore dal profilo.
        </div>
      ) : null}

      {isClaimedBySomeoneElse ? (
        <div className="mt-5 rounded-[24px] border border-zinc-200 bg-zinc-50 px-5 py-5 text-sm text-zinc-600">
          Questo venue è già gestito da {claimedByName || "un organizer verificato"}.
        </div>
      ) : null}

      {canManage ? (
        <form onSubmit={handleSave} className="mt-5 grid gap-5 lg:grid-cols-2">
          <label className="block text-sm font-medium text-zinc-700 lg:col-span-2">
            Descrizione venue
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              className="mt-2 w-full rounded-[24px] border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
              placeholder="Racconta che tipo di esperienze funziona meglio in questo spazio."
            />
          </label>

          <label className="block text-sm font-medium text-zinc-700">
            Capienza dichiarata
            <input
              type="number"
              min="0"
              value={capacity}
              onChange={(event) => setCapacity(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            />
          </label>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-zinc-700">Accessibilità e logistica</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {accessibilityOptions.map((option) => (
                <label key={option.key} className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
                  <input
                    type="checkbox"
                    checked={Boolean(accessibility[option.key])}
                    onChange={(event) =>
                      setAccessibility((current) => ({
                        ...current,
                        [option.key]: event.target.checked,
                      }))
                    }
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="space-y-3 lg:col-span-2">
            <ImageUpload
              onUpload={setUploadBufferUrl}
              currentUrl={uploadBufferUrl || null}
              label="Aggiungi una foto del venue"
            />
            <label className="block text-sm font-medium text-zinc-700">
              Galleria venue (un URL per riga)
              <textarea
                value={galleryUrls}
                onChange={(event) => setGalleryUrls(event.target.value)}
                rows={4}
                className="mt-2 w-full rounded-[24px] border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                placeholder="https://..."
              />
            </label>
          </div>

          <div className="space-y-3 lg:col-span-2">
            <div>
              <h3 className="text-sm font-medium text-zinc-700">Disponibilità settimanale</h3>
              <p className="mt-1 text-xs text-zinc-500">Inserisci fasce orarie separate da virgola, ad esempio 09:00-13:00, 17:00-23:00.</p>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {availabilityDays.map((day) => (
                <label key={day.key} className="block text-sm font-medium text-zinc-700">
                  {day.label}
                  <input
                    value={availability[day.key] || ""}
                    onChange={(event) =>
                      setAvailability((current) => ({
                        ...current,
                        [day.key]: event.target.value,
                      }))
                    }
                    className="mt-2 w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:bg-zinc-400"
            >
              {saving ? "Salvataggio..." : "Salva scheda venue"}
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
