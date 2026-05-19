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
  parseISODay,
  searchEvents,
  type EventCategory,
} from "@/lib/data";
import { normalizeSortOption, sortEvents, type EventSortOption } from "@/lib/sort";
import { getCurrentUser, getUserSavedEventIds } from "@/lib/auth";

type EventsPageProps = {
  searchParams: Promise<{
    category?: string | string[];
    date?: string | string[];
    /** Exact calendar day: YYYY-MM-DD — navigates here from calendar overflow links. */
    day?: string | string[];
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

function formatCountLabel(count: number) {
  return `${count} ${count === 1 ? "evento" : "eventi"}`;
}

function buildHref(category: string, date: string, view?: string, sort?: string, q?: string, day?: string) {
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

  // Preserve the exact-day filter when it is still relevant (i.e. when no
  // date-range filter is being set — choosing a range overrides an exact day).
  if (day && date === "tutti") {
    params.set("day", day);
  }

  const query = params.toString();
  return query ? `/events?${query}` : "/events";
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const query = await searchParams;
  const selectedCategory = normalizeCategory(readSingleParam(query.category));
  const selectedDate = normalizeDateFilter(readSingleParam(query.date));
  // Exact-day filter from calendar overflow links (YYYY-MM-DD). Takes priority
  // over the generic date filter when both are present.
  const exactDay = parseISODay(readSingleParam(query.day));
  // Format the validated exact day back to YYYY-MM-DD for use in buildHref.
  const exactDayStr = exactDay
    ? `${exactDay.getFullYear()}-${String(exactDay.getMonth() + 1).padStart(2, "0")}-${String(exactDay.getDate()).padStart(2, "0")}`
    : undefined;
  const searchQuery = readSingleParam(query.q) || "";
  const viewMode = readSingleParam(query.view) === "map" ? "map" : "list";
  const selectedSort = normalizeSortOption(readSingleParam(query.sort));

  // Parallel-fetch all events and (if searching) search results
  const [allEvents, searchResults, user] = await Promise.all([
    getAllEvents(),
    searchQuery.trim() ? searchEvents(searchQuery) : Promise.resolve(null),
    getCurrentUser(),
  ]);

  const categoryCounts = getEventCounts(allEvents, selectedDate);
  const dateCounts = getDateFilterCounts(allEvents, selectedCategory);

  const baseFiltered = searchResults
    ? filterEvents(searchResults, selectedCategory, selectedDate)
    : filterEvents(allEvents, selectedCategory, selectedDate);

  // When an exact calendar day is requested, narrow further to that specific date.
  const filtered = exactDay
    ? baseFiltered.filter((e) => {
        const d = new Date(e.startDate);
        return (
          d.getFullYear() === exactDay.getFullYear() &&
          d.getMonth() === exactDay.getMonth() &&
          d.getDate() === exactDay.getDate()
        );
      })
    : baseFiltered;

  // Fetch attendance counts before sorting so popularity uses real attendance data
  const filteredEventIds = filtered.map((e) => e.id);
  const [attendanceCounts, savedEventIds] = await Promise.all([
    getAttendanceCounts(filteredEventIds),
    user ? getUserSavedEventIds(user.id, filteredEventIds) : Promise.resolve(new Set<string>()),
  ]);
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
          <div role="group" aria-labelledby="events-category-label">
            <p id="events-category-label" className="text-sm font-medium text-zinc-500">Categorie</p>
            {/*
              On mobile: single-row horizontal scroll (filter-scroll hides the
              scrollbar track). On lg+: wrapping pill grid (the default layout).
            */}
            <div className="filter-scroll mt-3 flex gap-3 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-x-visible lg:pb-0">
              {categoryTabs.map((tab) => {
                const active = selectedCategory === tab.value;
                const count = categoryCounts[tab.value] ?? 0;
                const muted = count === 0 && tab.value !== "tutti";

                if (muted) {
                  return (
                    <span
                      key={tab.value}
                      className="shrink-0 cursor-default select-none rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-300"
                      aria-disabled="true"
                      aria-label={`${tab.label}: nessun evento disponibile`}
                    >
                      {tab.label}
                      <span className="ml-1.5 text-xs" aria-hidden="true">
                        {count}
                      </span>
                    </span>
                  );
                }

                return (
                  <Link
                    key={tab.value}
                    href={buildHref(tab.value, selectedDate, viewMode, selectedSort, searchQuery, exactDayStr)}
                    aria-current={active ? "page" : undefined}
                    aria-label={`${tab.label}. ${formatCountLabel(count)}${active ? ", filtro attivo" : ""}`}
                    className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? "bg-zinc-950 text-white"
                        : "border border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50"
                    }`}
                  >
                    {tab.label}
                    <span className={`ml-1.5 text-xs ${active ? "text-white/70" : "text-zinc-400"}`} aria-hidden="true">
                      {count}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div role="group" aria-labelledby="events-date-label">
            <p id="events-date-label" className="text-sm font-medium text-zinc-500">Quando</p>
            {/* Same horizontal-scroll treatment as the category row above */}
            <div className="filter-scroll mt-3 flex gap-3 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-x-visible lg:pb-0">
              <Link
                href={buildHref(selectedCategory, "tutti", viewMode, selectedSort, searchQuery, exactDayStr)}
                aria-current={selectedDate === "tutti" ? "page" : undefined}
                aria-label={`Tutte le date. ${formatCountLabel(dateCounts.tutti)}${selectedDate === "tutti" ? ", filtro attivo" : ""}`}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  selectedDate === "tutti"
                    ? "bg-zinc-950 text-white"
                    : "border border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50"
                }`}
              >
                Tutte le date
                <span className={`ml-1.5 text-xs ${selectedDate === "tutti" ? "text-white/70" : "text-zinc-400"}`} aria-hidden="true">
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
                      className="shrink-0 cursor-default select-none rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-300"
                      aria-disabled="true"
                      aria-label={`${tab.label}: nessun evento disponibile`}
                    >
                      {tab.label}
                      <span className="ml-1.5 text-xs" aria-hidden="true">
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
                    aria-label={`${tab.label}. ${formatCountLabel(count)}${active ? ", filtro attivo" : ""}`}
                    className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? "bg-zinc-950 text-white"
                        : "border border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50"
                    }`}
                  >
                    {tab.label}
                    <span className={`ml-1.5 text-xs ${active ? "text-white/70" : "text-zinc-400"}`} aria-hidden="true">
                      {count}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Active filter chips — only shown when non-default filters are applied */}
      {(selectedCategory !== "tutti" || selectedDate !== "tutti" || searchQuery || exactDay) ? (
        <div className="flex flex-wrap items-center gap-2" aria-label="Filtri attivi">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Filtri attivi:</span>
          {exactDay ? (
            <Link
              href={buildHref(selectedCategory, selectedDate, viewMode, selectedSort, searchQuery)}
              aria-label={`Rimuovi filtro giorno ${exactDay.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" })}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:border-rose-400"
            >
              {exactDay.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" })}
              <span aria-hidden="true" className="text-rose-400">×</span>
            </Link>
          ) : null}
          {selectedCategory !== "tutti" ? (
            <Link
              href={buildHref("tutti", selectedDate, viewMode, selectedSort, searchQuery, exactDayStr)}
              aria-label={`Rimuovi filtro categoria ${categoryTabs.find((t) => t.value === selectedCategory)?.label ?? selectedCategory}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-rose-300 hover:text-rose-700"
            >
              {categoryTabs.find((t) => t.value === selectedCategory)?.label ?? selectedCategory}
              <span aria-hidden="true" className="text-zinc-400">×</span>
            </Link>
          ) : null}
          {selectedDate !== "tutti" ? (
            <Link
              href={buildHref(selectedCategory, "tutti", viewMode, selectedSort, searchQuery)}
              aria-label={`Rimuovi filtro periodo ${dateTabs.find((t) => t.value === selectedDate)?.label ?? selectedDate}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-rose-300 hover:text-rose-700"
            >
              {dateTabs.find((t) => t.value === selectedDate)?.label ?? selectedDate}
              <span aria-hidden="true" className="text-zinc-400">×</span>
            </Link>
          ) : null}
          {searchQuery ? (
            <Link
              href={buildHref(selectedCategory, selectedDate, viewMode, selectedSort, "", exactDayStr)}
              aria-label={`Rimuovi ricerca ${searchQuery}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-rose-300 hover:text-rose-700"
            >
              &ldquo;{searchQuery}&rdquo;
              <span aria-hidden="true" className="text-zinc-400">×</span>
            </Link>
          ) : null}
          <Link
            href="/events"
            aria-label="Rimuovi tutti i filtri e torna alla lista completa"
            className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-200"
          >
            Rimuovi tutti i filtri
          </Link>
        </div>
      ) : null}

      <section className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-zinc-600" aria-live="polite">
            {searchQuery
              ? `${filteredEvents.length} ${filteredEvents.length === 1 ? "risultato" : "risultati"} per "${searchQuery}"`
              : `${filteredEvents.length} ${filteredEvents.length === 1 ? "evento trovato" : "eventi trovati"}`}
          </p>
          {/*
            On mobile this row is a single horizontally-scrollable strip
            (filter-scroll hides the scrollbar track) so it never wraps/overflows
            awkwardly.  On sm+ it stays as a wrapping flex row.
          */}
          <div className="filter-scroll flex overflow-x-auto pb-1 sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-2 sm:overflow-x-visible sm:pb-0">
            {/* Sort controls */}
            <div className="flex shrink-0 items-center gap-2" role="group" aria-label="Ordina eventi">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">Ordina</span>
              {sortTabs.map((tab) => {
                const active = selectedSort === tab.value;
                return (
                  <Link
                    key={tab.value}
                    href={buildHref(selectedCategory, selectedDate, viewMode, tab.value, searchQuery, exactDayStr)}
                    aria-current={active ? "page" : undefined}
                    aria-label={`Ordina per ${tab.label.toLowerCase()}${active ? ", attivo" : ""}`}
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
            <span className="mx-3 hidden h-5 w-px bg-zinc-200 sm:mx-0 sm:block" aria-hidden />
            {/* View toggle */}
            <div className="ml-3 flex shrink-0 items-center gap-2 sm:ml-0" role="group" aria-label="Cambia vista degli eventi">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">Vista</span>
              <Link
                href={buildHref(selectedCategory, selectedDate, "list", selectedSort, searchQuery, exactDayStr)}
                aria-label={viewMode === "list" ? "Vista lista attiva" : "Passa alla vista lista"}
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
                href={buildHref(selectedCategory, selectedDate, "map", selectedSort, searchQuery, exactDayStr)}
                aria-label={viewMode === "map" ? "Vista mappa attiva" : "Passa alla vista mappa"}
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
                initialSaved={savedEventIds.has(event.id)}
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
