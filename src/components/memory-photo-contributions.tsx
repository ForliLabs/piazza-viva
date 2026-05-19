"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import ImageUpload from "@/components/image-upload";
import { useToast } from "@/components/toast";

type PhotoItem = {
  id: string;
  imageUrl: string;
  caption: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
  };
};

type MemoryPhotoContributionsProps = {
  eventId: string;
  initialPhotos: PhotoItem[];
  canUpload: boolean;
  isPastEvent: boolean;
};

export default function MemoryPhotoContributions({
  eventId,
  initialPhotos,
  canUpload,
  isPastEvent,
}: MemoryPhotoContributionsProps) {
  const router = useRouter();
  const toast = useToast();
  const [photos, setPhotos] = useState(initialPhotos);
  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!imageUrl || loading) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/events/${eventId}/photos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl,
          caption: caption.trim() || undefined,
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        photo?: PhotoItem;
      };

      if (!response.ok || !payload.photo) {
        throw new Error(payload.error || "Impossibile pubblicare la foto.");
      }

      setPhotos((current) => [payload.photo!, ...current]);
      setImageUrl("");
      setCaption("");
      toast.success("Foto condivisa nella memory card.");
      router.refresh();
    } catch (submissionError) {
      const message =
        submissionError instanceof Error
          ? submissionError.message
          : "Impossibile pubblicare la foto.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-zinc-950">Contributi fotografici della community</h2>
          <p className="mt-2 text-sm text-zinc-600">
            Aggiungi uno scatto, una didascalia e aiuta la memory card a raccontare l&apos;evento dal punto di vista di chi c&apos;era.
          </p>
        </div>
        <div className="rounded-full bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-600">
          {photos.length} {photos.length === 1 ? "foto" : "foto"}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_1.4fr]">
        <div className="rounded-[24px] border border-zinc-200 bg-zinc-50 p-5">
          {isPastEvent ? (
            canUpload ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <ImageUpload
                  onUpload={setImageUrl}
                  currentUrl={imageUrl || null}
                  label="Foto della community"
                />
                <label className="block text-sm font-medium text-zinc-700">
                  Didascalia (opzionale)
                  <textarea
                    value={caption}
                    onChange={(inputEvent) => setCaption(inputEvent.target.value.slice(0, 180))}
                    rows={4}
                    placeholder="Racconta il momento, chi era sul palco o cosa rende speciale questo scatto."
                    className="mt-2 w-full rounded-[24px] border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                  />
                </label>
                <div className="flex items-center justify-between gap-4 text-xs text-zinc-500">
                  <span>Massimo 180 caratteri.</span>
                  <span>{caption.length}/180</span>
                </div>
                {error ? <p className="text-sm text-red-600">{error}</p> : null}
                <button
                  type="submit"
                  disabled={loading || !imageUrl}
                  className="rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:bg-zinc-400"
                >
                  {loading ? "Pubblicazione..." : "Pubblica foto"}
                </button>
              </form>
            ) : (
              <div className="space-y-3 text-sm text-zinc-600">
                <p className="font-semibold text-zinc-950">Accedi per contribuire</p>
                <p>
                  Le foto sono riservate ai membri della community autenticati, così possiamo attribuire ogni contributo correttamente.
                </p>
                <Link href="/auth/login" className="inline-flex rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800">
                  Accedi e aggiungi una foto
                </Link>
              </div>
            )
          ) : (
            <div className="space-y-3 text-sm text-zinc-600">
              <p className="font-semibold text-zinc-950">La raccolta si apre dopo l&apos;evento</p>
              <p>
                Torna qui quando l&apos;evento sarà passato: potrai caricare foto, aggiungere una didascalia e arricchire la memory card.
              </p>
            </div>
          )}
        </div>

        <div>
          {photos.length === 0 ? (
            <div className="rounded-[24px] border border-dashed border-zinc-300 px-6 py-12 text-center text-sm text-zinc-500">
              Nessuna foto ancora pubblicata. Il primo contributo può essere il tuo.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {photos.map((photo) => (
                <article key={photo.id} className="overflow-hidden rounded-[28px] border border-zinc-200 bg-white shadow-sm">
                  <div className="relative aspect-[4/3] bg-zinc-100">
                    <Image
                      src={photo.imageUrl}
                      alt={photo.caption || "Foto condivisa dalla community"}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="space-y-2 p-4">
                    <p className="text-sm font-semibold text-zinc-950">{photo.caption || "Scatto della community"}</p>
                    <div className="flex items-center justify-between gap-3 text-xs text-zinc-500">
                      <span>{photo.user.name || "Community"}</span>
                      <span>
                        {new Date(photo.createdAt).toLocaleDateString("it-IT", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
