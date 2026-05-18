import Link from "next/link";

import { NoEventsState, NoSearchResultsState } from "@/components/empty-states";
import EventCard from "@/components/event-card";
import SearchBar from "@/components/search-bar";
import MapWrapper from "@/components/map-wrapper";
import {
  filterEvents,
  getAllEvents,
  getAttendanceCounts,
  getEventCounts,
  getDateFilterCounts,
  normalizeCategory,
  normalizeDateFilter,
  searchEvents,
  type EventCategory,
} from "@/lib/data";
import { normalizeSortOption, sortEvents, type EventSortOption } from "@/lib/sort";

type EventsPageProps = {
  searchParams: Promise<{
    category?: string | string[];
    date?: string | string[];
    q?: string | string[];
    view?: string | string[];
    sort?: string | string[];
  }>;
};

const categoryTabs: Array<{ label: string; value: EventCategory | "tutti" }> = [
  { label: "Tutti", value: "tutti" },
  { label: "Cultura", value: "cultura" },
  { label: "Musica", value: "musica" },
  { label: "Cibo", value: "cibo" },
  { label: "Sport", value: "sport" },
  { label: "Università", value: "universita" },
  { label: "Famiglia", value: "famiglia" },
  { label: "Tradizione", value: "tradizione" },
  { label: "Socialità", value: "social" },
];

const dateTabs = [
  { label: "Oggi", value: "oggi" },
  { label: "Questa settimana", value: "settimana" },
  { label: "Weekend", value: "weekend" },
  { label: "Questo mese", value: "mese" },
] as const;

const sortTabs: Array<{ label: string; value: EventSortOption }> = [
  { label: "Data", value: "date" },
  { label: "Prezzo", value: "price" },
  { label: "Popolarità", value: "popularity" },
  { label: "Aggiunti di recente", value: "recent" },
];

function readSingleParam(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function buildHref(category: string, date: string, view?: string, sort?: string, q?: string) {
  const params = new URLSearchParams();

  if (category !== "tutti") {
    params.set("category", category);
  }

  if (date !== "tutti") {
    params.set("date", date);
  }

  if (view && view !== "list") {
    params.set("view", view);
  }

  if (sort && sort !== "date") {
    params.set("sort", sort);
  }

  if (q) {
    params.set("q", q);
  }

  const query = params.toString();
  return query ? `/events?${query}` : "/events";
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const query = await searchParams;
  const selectedCategory = normalizeCategory(readSingleParam(query.category));
  const selectedDate = normalizeDateFilter(readSingleParam(query.date));
  const searchQuery = readSingleParam(query.q) || "";
  const viewMode = readSingleParam(query.view) === "map" ? "map" : "list";
  const selectedSort = normalizeSortOption(readSingleParam(query.sort));

  // Parallel-fetch all events and (if searching) search results
  const [allEvents, searchResults] = await Promise.all([
    getAllEvents(),
    searchQuery.trim() ? searchEvents(searchQuery) : Promise.resolve(null),
  ]);

  const categoryCounts = getEventCounts(allEvents, selectedDate);
  const dateCounts = getDateFilterCounts(allEvents, selectedCategory);

  const filtered = searchResults
    ? filterEvents(searchResults, selectedCategory, selectedDate)
    : filterEvents(allEvents, selectedCategory, selectedDate);

  // Fetch attendance counts before sorting so popularity uses real attendance data
  const attendanceCounts = await getAttendanceCounts(filtered.map((e) => e.id));
  const filteredEvents = sortEvents(filtered, selectedSort, attendanceCounts);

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
              className="rounded-full border border-zinc-300 px-5 py-3 text-center text-sm font-semibold text-zinc-700 transition hover:border-zinc-400 hover:bg-zinc-50"
            >
              Vista calendario
            </Link>
            <Link
              href="/events/create"
              className="rounded-full bg-zinc-950 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-zinc-800"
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
                const count = categoryCounts[tab.value] ?? 0;
                const muted = count === 0 && tab.value !== "tutti";

                if (muted) {
                  return (
                    <span
                      key={tab.value}
                      role="link"
                      aria-disabled="true"
                      tabIndex={0}
                      className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-400 cursor-default"
                    >
                      {tab.label}
                      <span className="ml-1.5 text-xs text-zinc-400">
                        {count}
                      </span>
                    </span>
                  );
                }

                return (
                  <Link
                    key={tab.value}
                    href={buildHref(tab.value, selectedDate, viewMode, selectedSort, searchQuery)}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? "bg-zinc-950 text-white"
                        : "border border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50"
                    }`}
                  >
                    {tab.label}
                    <span className={`ml-1.5 text-xs ${active ? "text-white/70" : "text-zinc-400"}`}>
                      {count}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-zinc-500">Quando</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Link
                href={buildHref(selectedCategory, "tutti", viewMode, selectedSort, searchQuery)}
                aria-current={selectedDate === "tutti" ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  selectedDate === "tutti"
                    ? "bg-zinc-950 text-white"
                    : "border border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50"
                }`}
              >
                Tutte le date
                <span className={`ml-1.5 text-xs ${selectedDate === "tutti" ? "text-white/70" : "text-zinc-400"}`}>
                  {dateCounts.tutti}
                </span>
              </Link>
              {dateTabs.map((tab) => {
                const active = selectedDate === tab.value;
                const count = dateCounts[tab.value] ?? 0;
                const muted = count === 0;

                if (muted && !active) {
                  return (
                    <span
                      key={tab.value}
                      role="link"
                      aria-disabled="true"
                      tabIndex={0}
                      className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-400 cursor-default"
                    >
                      {tab.label}
                      <span className="ml-1.5 text-xs text-zinc-400">
                        {count}
                      </span>
                    </span>
                  );
                }

                return (
                  <Link
                    key={tab.value}
                    href={buildHref(selectedCategory, tab.value, viewMode, selectedSort, searchQuery)}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? "bg-zinc-950 text-white"
                        : "border border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50"
                    }`}
                  >
                    {tab.label}
                    <span className={`ml-1.5 text-xs ${active ? "text-white/70" : "text-zinc-400"}`}>
                      {count}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-zinc-600" aria-live="polite">
            {searchQuery
              ? `${filteredEvents.length} ${filteredEvents.length === 1 ? "risultato" : "risultati"} per "${searchQuery}"`
              : `${filteredEvents.length} ${filteredEvents.length === 1 ? "evento trovato" : "eventi trovati"}`}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {/* Sort controls */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">Ordina</span>
              {sortTabs.map((tab) => {
                const active = selectedSort === tab.value;
                return (
                  <Link
                    key={tab.value}
                    href={buildHref(selectedCategory, selectedDate, viewMode, tab.value, searchQuery)}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-zinc-950 text-white"
                        : "border border-zinc-300 bg-white text-zinc-600 hover:border-zinc-400 hover:bg-zinc-50"
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </div>
            {/* Visual separator */}
            <span className="hidden h-5 w-px bg-zinc-200 sm:block" aria-hidden />
            {/* View toggle */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">Vista</span>
              <Link
                href={buildHref(selectedCategory, selectedDate, "list", selectedSort, searchQuery)}
                aria-label="Vista lista"
                aria-current={viewMode === "list" ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  viewMode === "list"
                    ? "bg-zinc-950 text-white"
                    : "border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                Lista
              </Link>
              <Link
                href={buildHref(selectedCategory, selectedDate, "map", selectedSort, searchQuery)}
                aria-label="Vista mappa"
                aria-current={viewMode === "map" ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  viewMode === "map"
                    ? "bg-zinc-950 text-white"
                    : "border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                Mappa
              </Link>
            </div>
          </div>
        </div>

        {viewMode === "map" ? (
          <MapWrapper events={filteredEvents} />
        ) : filteredEvents.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                showDescription
                attendanceCount={attendanceCounts[event.id]}
              />
            ))}
          </div>
        ) : searchQuery ? (
          <NoSearchResultsState query={searchQuery} />
        ) : (
          <NoEventsState />
        )}
      </section>
    </div>
  );
}
