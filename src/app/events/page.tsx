import Link from "next/link";

import EventCard from "@/components/event-card";
import SearchBar from "@/components/search-bar";
import {
  filterEvents,
  getAllEvents,
  searchEvents,
  normalizeCategory,
  normalizeDateFilter,
  type EventCategory,
} from "@/lib/data";

type EventsPageProps = {
  searchParams: Promise<{
    category?: string | string[];
    date?: string | string[];
    q?: string | string[];
  }>;
};

const categoryTabs: Array<{ label: string; value: EventCategory | "tutti" }> = [
  { label: "Tutti", value: "tutti" },
  { label: "Cultura", value: "cultura" },
  { label: "Musica", value: "musica" },
  { label: "Cibo", value: "cibo" },
  { label: "Sport", value: "sport" },
  { label: "Università", value: "universita" },
];

const dateTabs = [
  { label: "Oggi", value: "oggi" },
  { label: "Questa settimana", value: "settimana" },
  { label: "Questo mese", value: "mese" },
] as const;

function readSingleParam(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function buildHref(category: string, date: string) {
  const params = new URLSearchParams();

  if (category !== "tutti") {
    params.set("category", category);
  }

  if (date !== "tutti") {
    params.set("date", date);
  }

  const query = params.toString();
  return query ? `/events?${query}` : "/events";
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const query = await searchParams;
  const selectedCategory = normalizeCategory(readSingleParam(query.category));
  const selectedDate = normalizeDateFilter(readSingleParam(query.date));
  const searchQuery = readSingleParam(query.q) || "";

  let filteredEvents;
  if (searchQuery.trim()) {
    filteredEvents = await searchEvents(searchQuery);
  } else {
    const allEvents = await getAllEvents();
    filteredEvents = filterEvents(allEvents, selectedCategory, selectedDate);
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-6 py-10 lg:px-8 lg:py-14">
      <section className="rounded-[36px] bg-white px-8 py-10 shadow-sm ring-1 ring-zinc-200 lg:px-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
              Agenda cittadina
            </p>
            <div className="space-y-3">
              <h1 className="text-4xl font-semibold tracking-tight text-zinc-950">
                Eventi a Forlì da segnare subito in agenda
              </h1>
              <p className="max-w-3xl text-base leading-7 text-zinc-600">
                Filtra per categoria o periodo e trova in pochi secondi cosa fare tra piazze, musei, campus e luoghi simbolo della città.
              </p>
              <SearchBar />
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/calendar"
              className="rounded-full border border-zinc-300 px-5 py-3 text-sm font-semibold text-zinc-700 transition hover:border-zinc-400 hover:bg-zinc-50"
            >
              Vista calendario
            </Link>
            <Link
              href="/events/create"
              className="rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Crea un evento
            </Link>
          </div>
        </div>
      </section>

      <section className="rounded-[32px] border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="space-y-6">
          <div>
            <p className="text-sm font-medium text-zinc-500">Categorie</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {categoryTabs.map((tab) => {
                const active = selectedCategory === tab.value;
                return (
                  <Link
                    key={tab.value}
                    href={buildHref(tab.value, selectedDate)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? "bg-zinc-950 text-white"
                        : "border border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50"
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-zinc-500">Quando</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Link
                href={buildHref(selectedCategory, "tutti")}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  selectedDate === "tutti"
                    ? "bg-zinc-950 text-white"
                    : "border border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50"
                }`}
              >
                Tutte le date
              </Link>
              {dateTabs.map((tab) => {
                const active = selectedDate === tab.value;
                return (
                  <Link
                    key={tab.value}
                    href={buildHref(selectedCategory, tab.value)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? "bg-zinc-950 text-white"
                        : "border border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50"
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-zinc-600">
            {searchQuery
              ? `${filteredEvents.length} ${filteredEvents.length === 1 ? "risultato" : "risultati"} per "${searchQuery}"`
              : `${filteredEvents.length} ${filteredEvents.length === 1 ? "evento trovato" : "eventi trovati"}`}
          </p>
        </div>

        {filteredEvents.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} showDescription />
            ))}
          </div>
        ) : (
          <div className="rounded-[32px] border border-dashed border-zinc-300 bg-white px-8 py-14 text-center shadow-sm">
            <h2 className="text-2xl font-semibold text-zinc-950">
              Nessun evento con questi filtri
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-zinc-600">
              Prova a cambiare categoria o intervallo di date: Forlì ha sempre qualcosa di nuovo da offrire.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
