import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getVenueBySlug, getVenueEventHistory } from "@/lib/venues";
import EventCard from "@/components/event-card";
import type { EventRecord, EventCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

type VenuePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: VenuePageProps): Promise<Metadata> {
  const { slug } = await params;
  const venue = await getVenueBySlug(slug);
  if (!venue) return { title: "Luogo non trovato" };

  return {
    title: `${venue.name} — PiazzaViva`,
    description: venue.description || `Eventi presso ${venue.name}, ${venue.address}, ${venue.city}`,
  };
}

export default async function VenuePage({ params }: VenuePageProps) {
  const { slug } = await params;
  const venue = await getVenueBySlug(slug);

  if (!venue) notFound();

  const history = await getVenueEventHistory(venue.id);

  function toRecord(e: (typeof history.upcoming)[0]): EventRecord {
    return {
      id: e.id, title: e.title, description: e.description,
      startDate: e.startDate.toISOString(), endDate: e.endDate?.toISOString(),
      venue: e.venue, address: e.address, city: e.city,
      category: e.category as EventCategory, organizer: e.organizer,
      organizerInfo: e.organizerInfo, price: e.price, image: e.image,
      imageUrl: e.imageUrl, featured: e.featured,
      latitude: e.latitude, longitude: e.longitude,
    };
  }

  const accessibilityInfo = venue.accessibility ? JSON.parse(venue.accessibility) as Record<string, boolean> : null;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-6 py-10 lg:px-8 lg:py-14">
      {/* JSON-LD Place schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Place",
            name: venue.name,
            address: { "@type": "PostalAddress", streetAddress: venue.address, addressLocality: venue.city },
            geo: { "@type": "GeoCoordinates", latitude: venue.latitude, longitude: venue.longitude },
            ...(venue.capacity ? { maximumAttendeeCapacity: venue.capacity } : {}),
          }),
        }}
      />

      <section className="rounded-[36px] bg-white p-8 shadow-sm ring-1 ring-zinc-200 lg:p-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">Luogo</p>
            <h1 className="text-4xl font-semibold tracking-tight text-zinc-950">{venue.name}</h1>
            <p className="text-base text-zinc-600">{venue.address}, {venue.city}</p>
            {venue.description && (
              <p className="max-w-2xl text-base leading-7 text-zinc-600">{venue.description}</p>
            )}
            {venue.claimedBy && venue.claimStatus === "approved" && (
              <p className="text-sm text-zinc-500">
                Gestito da{" "}
                <Link href={`/organizers/${venue.claimedBy.id}`} className="font-medium text-rose-700">
                  {venue.claimedBy.name}
                </Link>
              </p>
            )}
          </div>
          <div className="flex gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-zinc-950">{history.total}</p>
              <p className="text-sm text-zinc-500">Eventi totali</p>
            </div>
            {venue.capacity && (
              <div className="text-center">
                <p className="text-3xl font-bold text-zinc-950">{venue.capacity}</p>
                <p className="text-sm text-zinc-500">Capienza</p>
              </div>
            )}
          </div>
        </div>

        {accessibilityInfo && (
          <div className="mt-6 flex flex-wrap gap-2">
            {Object.entries(accessibilityInfo).map(([key, val]) =>
              val ? (
                <span key={key} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                  ✓ {key}
                </span>
              ) : null,
            )}
          </div>
        )}

        <div className="mt-6 rounded-2xl bg-zinc-50 p-5">
          <p className="text-xs uppercase tracking-widest text-zinc-500">Coordinate</p>
          <p className="mt-1 text-sm text-zinc-600">
            {venue.latitude.toFixed(4)}, {venue.longitude.toFixed(4)}
          </p>
        </div>
      </section>

      {history.upcoming.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-zinc-950">Prossimi eventi qui</h2>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {history.upcoming.map((e) => (
              <EventCard key={e.id} event={toRecord(e)} />
            ))}
          </div>
        </section>
      )}

      {history.past.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-zinc-950">Eventi passati</h2>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {history.past.map((e) => (
              <EventCard key={e.id} event={toRecord(e)} />
            ))}
          </div>
        </section>
      )}

      {history.upcoming.length === 0 && history.past.length === 0 && (
        <div className="rounded-[24px] border border-dashed border-zinc-300 bg-white px-8 py-12 text-center">
          <p className="text-zinc-600">Nessun evento ancora in questo luogo.</p>
          <Link href="/events" className="mt-4 inline-block text-sm font-semibold text-rose-700">
            Esplora tutti gli eventi →
          </Link>
        </div>
      )}
    </div>
  );
}
