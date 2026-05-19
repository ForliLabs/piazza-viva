import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import MemoryPhotoContributions from "@/components/memory-photo-contributions";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getEventById } from "@/lib/data";
import { getEventMemory } from "@/lib/memory";

export const dynamic = "force-dynamic";

type EventMemoryPageProps = {
  params: Promise<{ id: string }>;
};

function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export default async function EventMemoryPage({ params }: EventMemoryPageProps) {
  const { id } = await params;
  const event = await getEventById(id);
  if (!event) notFound();

  const [memory, currentUser, photos] = await Promise.all([
    getEventMemory(id),
    getCurrentUser(),
    prisma.eventPhoto.findMany({
      where: { eventId: id },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      take: 24,
    }),
  ]);
  const highlights = parseJson<Array<{ imageUrl: string; caption: string; contributor: string }>>(memory.photoHighlights, []);
  const keyMoments = parseJson<string[]>(memory.keyMoments, []);
  const isPastEvent = new Date(event.startDate) < new Date();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10 lg:px-8 lg:py-14">
      <section className="rounded-[36px] bg-white px-8 py-10 shadow-sm ring-1 ring-zinc-200 lg:px-12">
        <Link href={`/events/${event.id}`} className="text-sm font-semibold text-rose-700">← Torna all&apos;evento</Link>
        <p className="mt-4 text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">City cultural memory</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950">{event.title}</h1>
        <p className="mt-3 text-base leading-7 text-zinc-600">{memory.summary}</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm"><p className="text-sm text-zinc-500">Partecipazioni</p><p className="mt-2 text-3xl font-bold text-zinc-950">{memory.attendeeCount}</p></div>
        <div className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm"><p className="text-sm text-zinc-500">Check-in rate</p><p className="mt-2 text-3xl font-bold text-zinc-950">{memory.checkInRate ? `${memory.checkInRate}%` : "n/d"}</p></div>
        <div className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm"><p className="text-sm text-zinc-500">Rigenerato il</p><p className="mt-2 text-xl font-bold text-zinc-950">{new Date(memory.generatedAt).toLocaleDateString("it-IT")}</p></div>
      </section>

      <section className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-zinc-950">Momenti chiave</h2>
        <div className="mt-4 space-y-3">
          {keyMoments.length === 0 ? <p className="text-sm text-zinc-600">La memoria si arricchirà con commenti, foto e check-in.</p> : keyMoments.map((moment) => (
            <div key={moment} className="rounded-2xl bg-zinc-50 px-4 py-3 text-sm text-zinc-700">{moment}</div>
          ))}
        </div>
      </section>

      <section className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-zinc-950">Highlights fotografici</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {highlights.length === 0 ? <p className="text-sm text-zinc-600">Nessuna foto ancora disponibile.</p> : highlights.map((highlight) => (
            <article key={`${highlight.imageUrl}-${highlight.caption}`} className="overflow-hidden rounded-3xl bg-zinc-50">
              <div className="relative aspect-[4/3] bg-zinc-100">
                <Image
                  src={highlight.imageUrl}
                  alt={highlight.caption}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="p-5">
                <p className="text-sm font-semibold text-zinc-950">{highlight.caption}</p>
                <p className="mt-2 text-xs text-zinc-500">Contributo di {highlight.contributor}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <MemoryPhotoContributions
        eventId={event.id}
        initialPhotos={photos.map((photo) => ({
          id: photo.id,
          imageUrl: photo.imageUrl,
          caption: photo.caption,
          createdAt: photo.createdAt.toISOString(),
          user: photo.user,
        }))}
        canUpload={Boolean(currentUser)}
        isPastEvent={isPastEvent}
      />
    </div>
  );
}
