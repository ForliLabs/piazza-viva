import { getAllEvents } from "@/lib/data";
import MapWrapper from "@/components/map-wrapper";

export const revalidate = 0;

export default async function MapPage() {
  const events = await getAllEvents();

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-10 lg:px-8 lg:py-14">
      <section className="rounded-[36px] bg-white px-8 py-10 shadow-sm ring-1 ring-zinc-200 lg:px-12">
        <div className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
            Mappa degli eventi
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-950">
            Scopri cosa succede vicino a te
          </h1>
          <p className="max-w-3xl text-base leading-7 text-zinc-600">
            Esplora la mappa interattiva per trovare eventi, festival e momenti da vivere a Forlì e dintorni.
          </p>
        </div>
      </section>

      <MapWrapper events={events} />
    </div>
  );
}
