import Link from "next/link";
import { prisma } from "@/lib/db";
import QueueActions from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminQueuePage() {
  const draftEvents = await prisma.event.findMany({
    where: {
      OR: [
        { status: "draft" },
        { status: "draft", source: "scraped" },
      ],
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">Coda moderazione</h1>
        <p className="mt-1 text-sm text-zinc-600">
          {draftEvents.length} {draftEvents.length === 1 ? "evento" : "eventi"} in attesa di revisione
        </p>
      </div>

      {draftEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-8 py-14 text-center">
          <p className="text-3xl">✅</p>
          <h2 className="mt-4 text-xl font-semibold text-zinc-950">Nessun evento da moderare</h2>
          <p className="mt-2 text-sm text-zinc-600">
            La coda è vuota. Tutti gli eventi sono stati revisionati.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {draftEvents.map((event) => (
            <div
              key={event.id}
              className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold text-zinc-950">{event.title}</h3>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      event.source === "scraped"
                        ? "bg-blue-50 text-blue-700"
                        : "bg-zinc-100 text-zinc-600"
                    }`}>
                      {event.source === "scraped" ? "Scrappato" : "Manuale"}
                    </span>
                    <Link
                      href={`/events/${event.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-rose-700 hover:text-rose-800"
                    >
                      Anteprima completa ↗
                    </Link>
                  </div>
                  <p className="text-sm text-zinc-600 line-clamp-2">{event.description}</p>
                  <div className="flex flex-wrap gap-3 text-xs text-zinc-500">
                    <span>📍 {event.venue}</span>
                    <span>📅 {new Date(event.startDate).toLocaleDateString("it-IT", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}</span>
                    <span>🏷️ {event.category}</span>
                    <span>👤 {event.organizer}</span>
                    {event.price && <span>💰 €{event.price}</span>}
                  </div>
                </div>
                <QueueActions eventId={event.id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
