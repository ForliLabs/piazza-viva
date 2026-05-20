import Link from "next/link";

import { matchVenues } from "@/lib/venues";

type VenuesPageProps = {
  searchParams: Promise<{
    city?: string | string[];
    category?: string | string[];
    capacity?: string | string[];
  }>;
};

function readSingleParam(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

export const dynamic = "force-dynamic";

export default async function VenuesPage({ searchParams }: VenuesPageProps) {
  const params = await searchParams;
  const city = readSingleParam(params.city) || "Forlì";
  const category = readSingleParam(params.category) || "";
  const capacity = Number(readSingleParam(params.capacity) || 0) || undefined;

  const venues = await matchVenues({ city, category: category || undefined, capacity });

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-10 lg:px-8 lg:py-14">
      <section className="rounded-[36px] bg-white px-8 py-10 shadow-sm ring-1 ring-zinc-200 lg:px-12">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">Venue AI vibes engine</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950">Trova lo spazio giusto per il prossimo format</h1>
        <form className="mt-6 grid gap-4 md:grid-cols-4">
          <input name="city" defaultValue={city} placeholder="Città" className="rounded-2xl border border-zinc-300 px-4 py-3" />
          <input name="category" defaultValue={category} placeholder="Categoria" className="rounded-2xl border border-zinc-300 px-4 py-3" />
          <input name="capacity" defaultValue={capacity || ""} type="number" min="0" placeholder="Capienza desiderata" className="rounded-2xl border border-zinc-300 px-4 py-3" />
          <button type="submit" className="rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white hover:bg-zinc-800">Calcola match</button>
        </form>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        {venues.map((venue) => (
          <Link key={venue.id} href={`/venues/${venue.slug}`} className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Score {venue.score}/100</p>
                <h2 className="mt-2 text-2xl font-semibold text-zinc-950">{venue.name}</h2>
                <p className="mt-2 text-sm text-zinc-600">{venue.address} · {venue.city}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    venue.claimStatus === "approved"
                      ? "bg-emerald-50 text-emerald-700"
                      : venue.claimStatus === "pending"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-zinc-100 text-zinc-600"
                  }`}>
                    {venue.claimStatus === "approved"
                      ? "Venue gestito"
                      : venue.claimStatus === "pending"
                        ? "Claim in revisione"
                        : "Claim disponibile"}
                  </span>
                </div>
              </div>
              {venue.capacity && <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm font-semibold text-zinc-700">{venue.capacity} pax</span>}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {venue.vibeTags.map((tag: string) => (
                <span key={tag} className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">{tag}</span>
              ))}
            </div>
            <div className="mt-4 grid gap-3 text-sm text-zinc-600 sm:grid-cols-3">
              <div className="rounded-2xl bg-zinc-50 px-4 py-3">Conversione media<br /><strong className="text-zinc-950">{venue.avgConversionRate ? `${venue.avgConversionRate}%` : "n/d"}</strong></div>
              <div className="rounded-2xl bg-zinc-50 px-4 py-3">Ticket medio<br /><strong className="text-zinc-950">{venue.avgTicketPrice ? `€${venue.avgTicketPrice.toFixed(2)}` : "n/d"}</strong></div>
              <div className="rounded-2xl bg-zinc-50 px-4 py-3">Success rate<br /><strong className="text-zinc-950">{venue.successRate ? `${venue.successRate}%` : "n/d"}</strong></div>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
