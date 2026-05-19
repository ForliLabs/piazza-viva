import { prisma } from "@/lib/db";
import type { EventModel as PrismaEvent } from "@/generated/prisma/models";
import { tokenizeQuery, scoreEvent } from "@/lib/search";
import { getWeekendRange } from "@/lib/date-utils";
import { generateSeriesDatesFromRule } from "@/lib/recurrence";
import {
  categoryMeta,
  getCategoryMeta,
  formatEventDateTime,
  formatEventCardDate,
  formatEventTime,
  formatEventSchedule,
  formatPrice,
  formatRelativeDay,
  getRelativeDayVariant,
  relativeDayBadgeStyles,
  type EventCategory,
  type EventRecord,
  type CreateEventInput,
  type RelativeDayVariant,
} from "@/lib/types";

export {
  categoryMeta,
  getCategoryMeta,
  formatEventDateTime,
  formatEventCardDate,
  formatEventTime,
  formatEventSchedule,
  formatPrice,
  formatRelativeDay,
  getRelativeDayVariant,
  relativeDayBadgeStyles,
};
export type { EventCategory, EventRecord, CreateEventInput, RelativeDayVariant };

function prismaEventToRecord(event: PrismaEvent): EventRecord {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    startDate: event.startDate.toISOString(),
    endDate: event.endDate?.toISOString(),
    venue: event.venue,
    address: event.address,
    city: event.city,
    category: event.category as EventCategory,
    organizer: event.organizer,
    organizerInfo: event.organizerInfo,
    price: event.price,
    image: event.image,
    imageUrl: event.imageUrl,
    featured: event.featured,
    latitude: event.latitude,
    longitude: event.longitude,
    status: event.status,
    source: event.source,
    capacity: event.capacity,
    organizerId: event.organizerId,
    seriesId: event.seriesId,
    seriesName: event.seriesName,
    recurrenceRule: event.recurrenceRule,
    rejectionCategory: event.rejectionCategory,
    rejectionReason: event.rejectionReason,
    stripePaymentId: event.stripePaymentId,
    stripeSessionId: event.stripeSessionId,
  };
}

export const seedEvents: EventRecord[] = [
  {
    id: "mercato-contadino",
    title: "Mercato Contadino",
    description:
      "Bancarelle di produttori locali, formaggi della collina forlivese, ortaggi di stagione e pane appena sfornato. Un appuntamento del mattino perfetto per chi vuole fare la spesa bene e fermarsi per una colazione in centro.",
    startDate: "2026-05-13T08:00:00+02:00",
    endDate: "2026-05-13T13:00:00+02:00",
    venue: "Piazza Cavour",
    address: "Piazza Cavour",
    city: "Forlì",
    category: "cibo",
    organizer: "Campagna Amica Forlì-Cesena",
    organizerInfo:
      "Mercato a ingresso libero con produttori del territorio e area degustazione.",
    price: null,
    image: "Mercato, cassette di frutta e colori di stagione",
    featured: true,
    latitude: 44.2239,
    longitude: 12.0407,
  },
  {
    id: "aperitivo-in-piazza",
    title: "Aperitivo in Piazza",
    description:
      "Cocktail signature, DJ set soft house e tavolini all'aperto lungo Corso Garibaldi per ritrovarsi dopo il lavoro. Un format semplice e molto forlivese, pensato per incontrarsi e scoprire nuovi locali del centro.",
    startDate: "2026-05-13T19:00:00+02:00",
    endDate: "2026-05-13T22:30:00+02:00",
    venue: "Corso Garibaldi",
    address: "Corso Garibaldi, area pedonale",
    city: "Forlì",
    category: "social",
    organizer: "Associazione Centro Storico Forlì",
    organizerInfo:
      "Prima consumazione inclusa nel ticket e promo dedicate ai locali aderenti.",
    price: 12,
    image: "Calici, dehors e luci del centro storico",
    featured: true,
    latitude: 44.2218,
    longitude: 12.0414,
  },
  {
    id: "mostra-musei-san-domenico",
    title: "Mostra ai Musei San Domenico",
    description:
      "Un percorso espositivo dedicato alla pittura italiana tra Ottocento e Novecento, con visite guidate serali il sabato. Le sale del complesso di San Domenico diventano il cuore culturale del weekend forlivese.",
    startDate: "2026-05-16T10:00:00+02:00",
    endDate: "2026-05-16T18:30:00+02:00",
    venue: "Musei San Domenico",
    address: "Piazza Guido da Montefeltro, 12",
    city: "Forlì",
    category: "cultura",
    organizer: "Fondazione Cassa dei Risparmi di Forlì",
    organizerInfo:
      "Biglietto ridotto per under 30 e visite guidate prenotabili in app.",
    price: 14,
    image: "Chiostri, affreschi e luce museale",
    featured: true,
    latitude: 44.2223,
    longitude: 12.0392,
  },
  {
    id: "laboratorio-ceramica-bambini",
    title: "Laboratorio di ceramica per bambini",
    description:
      "Un pomeriggio creativo alla Fabbrica delle Candele con argilla, colori e piccoli oggetti da portare a casa. Ideale per famiglie che cercano un'attività culturale e manuale da condividere.",
    startDate: "2026-05-17T16:00:00+02:00",
    endDate: "2026-05-17T18:00:00+02:00",
    venue: "Fabbrica delle Candele",
    address: "Piazzetta Corbizzi, 30",
    city: "Forlì",
    category: "famiglia",
    organizer: "Fabbrica delle Candele",
    organizerInfo:
      "Posti limitati, materiali inclusi e fascia consigliata 6-11 anni.",
    price: 10,
    image: "Mani nell'argilla e tavoli di laboratorio",
    latitude: 44.2212,
    longitude: 12.0436,
  },
  {
    id: "run-for-wellness",
    title: "Run for Wellness al Parco Urbano",
    description:
      "Allenamento collettivo con coach, percorso da 5 km e stretching finale nel verde del Parco Urbano Franco Agosto. Un appuntamento aperto sia a runner abituali sia a chi vuole rimettersi in movimento.",
    startDate: "2026-05-18T18:30:00+02:00",
    endDate: "2026-05-18T20:00:00+02:00",
    venue: "Parco Urbano Franco Agosto",
    address: "Via Fiume Montone, ingresso lato piscina",
    city: "Forlì",
    category: "sport",
    organizer: "Wellness Foundation",
    organizerInfo:
      "Ritrovo alle 18:00, pacco gara leggero e deposito borse disponibile.",
    price: 8,
    image: "Runner al tramonto nel parco",
    featured: true,
    latitude: 44.2295,
    longitude: 12.0528,
  },
  {
    id: "cara-forli-festival-del-liscio",
    title: "Cara Forlì — Festival del Liscio",
    description:
      "Una serata sotto le stelle in Piazza Saffi con orchestra dal vivo, pista da ballo all'aperto e scuole di danza della Romagna. L'evento perfetto per chi vuole vivere la tradizione musicale locale con energia contemporanea.",
    startDate: "2026-05-20T21:00:00+02:00",
    endDate: "2026-05-20T23:45:00+02:00",
    venue: "Piazza Saffi",
    address: "Piazza Aurelio Saffi",
    city: "Forlì",
    category: "musica",
    organizer: "Comune di Forlì",
    organizerInfo:
      "Piazza con accesso libero, area sedute e spazio dedicato alle scuole di ballo.",
    price: null,
    image: "Palco in piazza, luci calde e coppie che ballano",
    featured: true,
    latitude: 44.2226,
    longitude: 12.0409,
  },
  {
    id: "open-day-campus-forli",
    title: "Open Day Campus di Forlì",
    description:
      "Presentazioni dei corsi, tour delle aule, desk orientamento e incontri con tutor e studenti internazionali. Un'occasione concreta per respirare la vita universitaria forlivese e fare domande sui percorsi di studio.",
    startDate: "2026-05-21T15:00:00+02:00",
    endDate: "2026-05-21T18:30:00+02:00",
    venue: "Campus di Forlì",
    address: "Piazzale della Vittoria, 15",
    city: "Forlì",
    category: "universita",
    organizer: "Università di Bologna — Campus di Forlì",
    organizerInfo:
      "Ingresso gratuito con desk dedicato a lauree, magistrali e mobilità internazionale.",
    price: null,
    image: "Cortile universitario e studenti in visita",
    latitude: 44.2216,
    longitude: 12.043,
  },
  {
    id: "torneo-serale-padel-monti",
    title: "Torneo serale di padel",
    description:
      "Gironi rapidi, musica in sottofondo e area ristoro per un torneo amatoriale aperto a coppie miste. Una serata sportiva informale, ideale per chi vuole giocare e conoscere nuove persone.",
    startDate: "2026-05-22T20:00:00+02:00",
    endDate: "2026-05-22T23:30:00+02:00",
    venue: "Polisportivo Monti",
    address: "Via Sillaro, 42",
    city: "Forlì",
    category: "sport",
    organizer: "Polisportivo Monti",
    organizerInfo:
      "Iscrizione a coppia, racchette disponibili a noleggio e premi finali.",
    price: 5,
    image: "Campo da padel illuminato e sfida serale",
    latitude: 44.2168,
    longitude: 12.0615,
  },
  {
    id: "degustazione-romagna-craft-beer",
    title: "Degustazione Romagna Craft Beer",
    description:
      "Un percorso di assaggi guidati con birrifici artigianali della Romagna, street food selezionato e talk brevi sui processi di produzione. L'atmosfera industriale di ExATR rende la serata ancora più speciale.",
    startDate: "2026-05-23T19:30:00+02:00",
    endDate: "2026-05-23T23:00:00+02:00",
    venue: "ExATR",
    address: "Piazzale della Vittoria, 27",
    city: "Forlì",
    category: "cibo",
    organizer: "Visit Romagna",
    organizerInfo:
      "Calice ufficiale incluso e area food con proposte vegetariane.",
    price: 18,
    image: "Birre artigianali e tavoli condivisi",
    latitude: 44.2214,
    longitude: 12.0442,
  },
  {
    id: "festa-de-le-sdaz",
    title: "Festa de Lé Sdàz",
    description:
      "La grande festa di Forlimpopoli dedicata alla sfoglia tirata al matterello, con stand gastronomici, musica popolare e spettacoli itineranti. Un classico del territorio che richiama Forlì e tutta la Romagna.",
    startDate: "2026-05-24T18:00:00+02:00",
    endDate: "2026-05-24T23:30:00+02:00",
    venue: "Centro storico di Forlimpopoli",
    address: "Piazza Fratti",
    city: "Forlimpopoli",
    category: "tradizione",
    organizer: "Comune di Forlimpopoli",
    organizerInfo:
      "Ingresso libero; consigliato arrivare presto per le degustazioni più richieste.",
    price: null,
    image: "Sfogline, tavolate e festa di paese",
    latitude: 44.1883,
    longitude: 12.1295,
  },
  {
    id: "career-day-unibo-forli",
    title: "Career Day UNIBO Forlì",
    description:
      "Aziende del territorio, consulenze CV, colloqui rapidi e networking con alumni del campus. Un evento utile per studenti e neolaureati che vogliono orientarsi tra opportunità locali e internazionali.",
    startDate: "2026-05-27T10:00:00+02:00",
    endDate: "2026-05-27T17:00:00+02:00",
    venue: "Teaching Hub",
    address: "Viale Corridoni, 20",
    city: "Forlì",
    category: "universita",
    organizer: "Alma Mater Placement",
    organizerInfo:
      "Porta CV aggiornato e profilo LinkedIn: sono previsti mini colloqui in presenza.",
    price: null,
    image: "Stand aziendali e studenti in networking",
    latitude: 44.2208,
    longitude: 12.0457,
  },
  {
    id: "cinema-sotto-le-stelle",
    title: "Cinema sotto le stelle",
    description:
      "Proiezione serale all'aperto con plaid, sedute informali e area bibite nel chiostro. Il programma è pensato per un pubblico trasversale, tra famiglie, coppie e gruppi di amici.",
    startDate: "2026-05-29T21:30:00+02:00",
    endDate: "2026-05-29T23:30:00+02:00",
    venue: "Arena San Domenico",
    address: "Via Andrelini, 59",
    city: "Forlì",
    category: "famiglia",
    organizer: "Spazi Indecisi",
    organizerInfo:
      "Posti non numerati, ingresso gratuito fino a esaurimento sedute.",
    price: null,
    image: "Schermo all'aperto e sedie nel chiostro",
    latitude: 44.2219,
    longitude: 12.0397,
  },
  {
    id: "visita-guidata-rocca-ravaldino",
    title: "Visita guidata alla Rocca di Ravaldino",
    description:
      "Una passeggiata narrata tra mura, cortili e storie di Caterina Sforza, con accesso a spazi normalmente chiusi al pubblico. Un modo suggestivo per rileggere la storia di Forlì al tramonto.",
    startDate: "2026-05-30T18:00:00+02:00",
    endDate: "2026-05-30T19:30:00+02:00",
    venue: "Rocca di Ravaldino",
    address: "Via Giovanni dalle Bande Nere, 1",
    city: "Forlì",
    category: "cultura",
    organizer: "ConfGuide Forlì-Cesena",
    organizerInfo:
      "Prenotazione consigliata; gruppo massimo di 25 persone.",
    price: 9,
    image: "Mura storiche e visita al tramonto",
    latitude: 44.2236,
    longitude: 12.0343,
  },
  {
    id: "concerto-alba-rocca-ravaldino",
    title: "Concerto all'alba alla Rocca",
    description:
      "Set acustico all'alba con repertorio tra cantautorato e jazz leggero, caffè finale e atmosfera raccolta. Un evento speciale per chi ama vivere la città nei suoi momenti più silenziosi.",
    startDate: "2026-06-01T06:00:00+02:00",
    endDate: "2026-06-01T07:30:00+02:00",
    venue: "Rocca di Ravaldino",
    address: "Via Giovanni dalle Bande Nere, 1",
    city: "Forlì",
    category: "musica",
    organizer: "Emilia Romagna Festival",
    organizerInfo:
      "Concerto gratuito con posti limitati; consigliato portare una felpa leggera.",
    price: null,
    image: "Palco minimale e luce dell'alba",
    latitude: 44.2236,
    longitude: 12.0343,
  },
  {
    id: "hackathon-civic-tech-forli",
    title: "Hackathon Civic Tech Forlì",
    description:
      "24 ore di idee, prototipi digitali e mentorship per immaginare servizi più utili a studenti, cittadini e quartieri. Un evento intenso ma aperto anche a chi partecipa per la prima volta.",
    startDate: "2026-06-05T09:00:00+02:00",
    endDate: "2026-06-06T18:00:00+02:00",
    venue: "Sala XC Pacifici",
    address: "Via Giorgio Regnoli, 45",
    city: "Forlì",
    category: "universita",
    organizer: "Comune di Forlì + Campus di Forlì",
    organizerInfo:
      "Team multidisciplinari, mentor tech e premio finale per il progetto vincitore.",
    price: null,
    image: "Laptop, post-it e tavoli di co-design",
    latitude: 44.2204,
    longitude: 12.0424,
  },
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

function shouldSeedDemoEvents() {
  return process.env.ALLOW_DEMO_SEED === "true" || process.env.NODE_ENV !== "production";
}

let _seeded = false;

async function ensureSeeded() {
  if (_seeded || !shouldSeedDemoEvents()) {
    return;
  }

  const count = await prisma.event.count();
  if (count === 0) {
    await prisma.event.createMany({
      data: seedEvents.map((e) => ({
        id: e.id,
        title: e.title,
        description: e.description,
        startDate: new Date(e.startDate),
        endDate: e.endDate ? new Date(e.endDate) : null,
        venue: e.venue,
        address: e.address,
        city: e.city,
        category: e.category,
        organizer: e.organizer,
        organizerInfo: e.organizerInfo,
        price: e.price,
        image: e.image,
        featured: e.featured ?? false,
        latitude: e.latitude,
        longitude: e.longitude,
      })),
    });
  }
  _seeded = true;
}

export async function getAllEvents(): Promise<EventRecord[]> {
  await ensureSeeded();
  const events = await prisma.event.findMany({
    where: { status: "published" },
    orderBy: { startDate: "asc" },
  });
  return events.map(prismaEventToRecord);
}

export async function searchEvents(query: string, limit = 20): Promise<EventRecord[]> {
  await ensureSeeded();
  if (!query || query.trim().length === 0) return [];

  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) return [];

  // Broaden candidate matching: fetch all published events and score locally
  // For a larger dataset, we could pre-filter with an OR query on each token
  const q = query.trim().toLowerCase();
  const candidates = await prisma.event.findMany({
    where: {
      status: "published",
      OR: [
        { title: { contains: q } },
        { description: { contains: q } },
        { venue: { contains: q } },
        { organizer: { contains: q } },
        { address: { contains: q } },
        { city: { contains: q } },
        // Also match individual tokens for broader recall
        ...tokens.flatMap((token) => [
          { title: { contains: token } },
          { venue: { contains: token } },
          { city: { contains: token } },
        ]),
      ],
    },
    orderBy: { startDate: "asc" },
    take: limit * 3,
  });

  const records = candidates.map(prismaEventToRecord);
  const scored = records
    .map((event) => ({ event, score: scoreEvent(event, tokens) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map(({ event }) => event);
}

export async function getFeaturedEvents(limit = 6): Promise<EventRecord[]> {
  await ensureSeeded();
  const events = await prisma.event.findMany({
    where: { status: "published", featured: true },
    orderBy: { startDate: "asc" },
    take: limit,
  });
  return events.map(prismaEventToRecord);
}

export async function getEventById(id: string): Promise<EventRecord | undefined> {
  await ensureSeeded();
  const event = await prisma.event.findUnique({ where: { id } });
  return event ? prismaEventToRecord(event) : undefined;
}

export async function getRelatedEvents(id: string, category: EventCategory, limit = 3): Promise<EventRecord[]> {
  await ensureSeeded();
  const sameCategory = await prisma.event.findMany({
    where: { id: { not: id }, category, status: "published" },
    orderBy: { startDate: "asc" },
    take: limit,
  });

  if (sameCategory.length >= limit) {
    return sameCategory.map(prismaEventToRecord);
  }

  const remaining = limit - sameCategory.length;
  const fallback = await prisma.event.findMany({
    where: {
      id: { not: id },
      category: { not: category },
      status: "published",
    },
    orderBy: { startDate: "asc" },
    take: remaining,
  });

  return [...sameCategory, ...fallback].map(prismaEventToRecord);
}

export type EventDateFilter = "oggi" | "settimana" | "weekend" | "mese" | "tutti";

function isSameDay(first: Date, second: Date) {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

/**
 * Parse an ISO date string of the form "YYYY-MM-DD".
 * Returns the corresponding Date at midnight local time, or null if invalid.
 */
export function parseISODay(value: string | undefined): Date | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const date = Number(match[3]);
  if (Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(date)) return null;
  if (month < 0 || month > 11 || date < 1 || date > 31) return null;
  const d = new Date(year, month, date);
  // Reject overflowed dates (e.g. 2024-02-31 silently becomes 2024-03-02).
  if (d.getFullYear() !== year || d.getMonth() !== month || d.getDate() !== date) return null;
  return d;
}

export { getWeekendRange } from "@/lib/date-utils";

export function filterEvents(
  events: EventRecord[],
  category: EventCategory | "tutti" = "tutti",
  dateFilter: EventDateFilter = "tutti",
) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfWeek = new Date(startOfToday);
  endOfWeek.setDate(startOfToday.getDate() + 7);

  return events.filter((event) => {
    const eventDate = new Date(event.startDate);
    const matchesCategory = category === "tutti" || event.category === category;

    let matchesDate: boolean;
    switch (dateFilter) {
      case "oggi":
        matchesDate = isSameDay(eventDate, now);
        break;
      case "settimana":
        matchesDate = eventDate >= startOfToday && eventDate < endOfWeek;
        break;
      case "mese":
        matchesDate =
          eventDate.getFullYear() === now.getFullYear() &&
          eventDate.getMonth() === now.getMonth();
        break;
      case "weekend": {
        const { start, end } = getWeekendRange(now);
        matchesDate = eventDate >= start && eventDate <= end;
        break;
      }
      case "tutti":
      default:
        matchesDate = true;
        break;
    }

    return matchesCategory && matchesDate;
  });
}

function validateCategory(value: string): value is EventCategory {
  return value in categoryMeta;
}

export function normalizeCategory(value: string | undefined) {
  if (!value || value === "tutti") {
    return "tutti" as const;
  }

  return validateCategory(value) ? value : "tutti";
}

export function normalizeDateFilter(value: string | undefined): EventDateFilter {
  if (value === "oggi" || value === "settimana" || value === "weekend" || value === "mese") {
    return value;
  }

  return "tutti";
}

export async function getWeekendEvents(limit = 6): Promise<EventRecord[]> {
  const allEvents = await getAllEvents();
  const { start, end } = getWeekendRange();
  return allEvents
    .filter((e) => {
      const d = new Date(e.startDate);
      return d >= start && d <= end;
    })
    .slice(0, limit);
}

export function getEventCounts(
  events: EventRecord[],
  dateFilter: EventDateFilter = "tutti",
): Record<EventCategory | "tutti", number> {
  const counts = { tutti: 0 } as Record<EventCategory | "tutti", number>;
  for (const key of Object.keys(categoryMeta)) {
    counts[key as EventCategory] = 0;
  }

  const filtered = filterEvents(events, "tutti", dateFilter);
  counts.tutti = filtered.length;
  for (const event of filtered) {
    counts[event.category] = (counts[event.category] || 0) + 1;
  }

  return counts;
}

export function getDateFilterCounts(
  events: EventRecord[],
  category: EventCategory | "tutti" = "tutti",
): Record<EventDateFilter, number> {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfWeek = new Date(startOfToday);
  endOfWeek.setDate(startOfToday.getDate() + 7);
  const { start: weekendStart, end: weekendEnd } = getWeekendRange(now);
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const counts: Record<EventDateFilter, number> = {
    oggi: 0,
    settimana: 0,
    weekend: 0,
    mese: 0,
    tutti: 0,
  };

  for (const event of events) {
    if (category !== "tutti" && event.category !== category) continue;

    const eventDate = new Date(event.startDate);
    counts.tutti++;

    if (isSameDay(eventDate, now)) counts.oggi++;
    if (eventDate >= startOfToday && eventDate < endOfWeek) counts.settimana++;
    if (eventDate >= weekendStart && eventDate <= weekendEnd) counts.weekend++;
    if (eventDate.getFullYear() === currentYear && eventDate.getMonth() === currentMonth) counts.mese++;
  }

  return counts;
}

export async function createEvent(input: CreateEventInput) {
  const title = input.title.trim();
  const description = input.description.trim();
  const venue = input.venue.trim();
  const address = input.address.trim();
  const organizer = (input.organizer || "Comunità PiazzaViva").trim();
  const organizerInfo = (
    input.organizerInfo || "Evento pubblicato tramite la community di PiazzaViva."
  ).trim();
  const city = (input.city || "Forlì").trim();

  if (title.length < 4) {
    throw new Error("Inserisci un titolo di almeno 4 caratteri.");
  }

  if (description.length < 20) {
    throw new Error("La descrizione deve avere almeno 20 caratteri.");
  }

  if (!input.startDate) {
    throw new Error("Seleziona data e ora dell'evento.");
  }

  if (!venue) {
    throw new Error("Inserisci il luogo dell'evento.");
  }

  if (!address) {
    throw new Error("Inserisci un indirizzo o un punto di ritrovo.");
  }

  if (!validateCategory(input.category)) {
    throw new Error("Seleziona una categoria valida.");
  }

  if (input.price !== undefined && input.price !== null && input.price < 0) {
    throw new Error("Il prezzo non può essere negativo.");
  }

  const baseId = slugify(title) || "evento";
  const id = `${baseId}-${Date.now().toString(36)}`;

  const event = await prisma.event.create({
    data: {
      id,
      title,
      description,
      startDate: new Date(input.startDate),
      endDate: input.endDate ? new Date(input.endDate) : null,
      venue,
      address,
      city,
      category: input.category,
      organizer,
      organizerInfo,
      price:
        input.price === undefined || input.price === null || Number(input.price) === 0
          ? null
          : Number(input.price),
      image: input.image?.trim() || `${title} a ${venue}`,
      imageUrl: input.imageUrl?.trim() || null,
      latitude: input.latitude ?? 44.222,
      longitude: input.longitude ?? 12.041,
      capacity: input.capacity ?? null,
      organizerId: input.organizerId ?? null,
      seriesName: input.seriesName ?? null,
      recurrenceRule: input.recurrenceRule ?? null,
    },
  });

  return prismaEventToRecord(event);
}

export async function updateEvent(id: string, updates: Partial<CreateEventInput>) {
  // Validate provided fields consistently with createEvent rules
  if (updates.title !== undefined) {
    const title = updates.title.trim();
    if (title.length < 4) throw new Error("Inserisci un titolo di almeno 4 caratteri.");
  }
  if (updates.description !== undefined) {
    const desc = updates.description.trim();
    if (desc.length < 20) throw new Error("La descrizione deve avere almeno 20 caratteri.");
  }
  if (updates.venue !== undefined && !updates.venue.trim()) {
    throw new Error("Inserisci il luogo dell'evento.");
  }
  if (updates.address !== undefined && !updates.address.trim()) {
    throw new Error("Inserisci un indirizzo o un punto di ritrovo.");
  }
  if (updates.category !== undefined && !validateCategory(updates.category)) {
    throw new Error("Seleziona una categoria valida.");
  }
  if (updates.price !== undefined && updates.price !== null && updates.price < 0) {
    throw new Error("Il prezzo non può essere negativo.");
  }

  const data: Record<string, unknown> = {};
  if (updates.title !== undefined) data.title = updates.title.trim();
  if (updates.description !== undefined) data.description = updates.description.trim();
  if (updates.startDate !== undefined) data.startDate = new Date(updates.startDate);
  if (updates.endDate !== undefined) data.endDate = updates.endDate ? new Date(updates.endDate) : null;
  if (updates.venue !== undefined) data.venue = updates.venue.trim();
  if (updates.address !== undefined) data.address = updates.address.trim();
  if (updates.city !== undefined) data.city = updates.city.trim();
  if (updates.category !== undefined) data.category = updates.category;
  if (updates.organizer !== undefined) data.organizer = updates.organizer.trim();
  if (updates.organizerInfo !== undefined) data.organizerInfo = updates.organizerInfo.trim();
  if (updates.price !== undefined) data.price = updates.price;
  if (updates.image !== undefined) data.image = updates.image.trim();
  if (updates.imageUrl !== undefined) data.imageUrl = updates.imageUrl.trim();
  if (updates.capacity !== undefined) data.capacity = updates.capacity;
  if (updates.latitude !== undefined) data.latitude = updates.latitude;
  if (updates.longitude !== undefined) data.longitude = updates.longitude;
  if (updates.seriesName !== undefined) data.seriesName = updates.seriesName ? updates.seriesName.trim() : null;
  if (updates.recurrenceRule !== undefined) data.recurrenceRule = updates.recurrenceRule ? updates.recurrenceRule.trim() : null;

  const event = await prisma.event.update({ where: { id }, data });
  return prismaEventToRecord(event);
}

export async function deleteEvent(id: string) {
  await prisma.event.delete({ where: { id } });
}

export async function getEventsByOrganizer(organizerId: string): Promise<EventRecord[]> {
  const events = await prisma.event.findMany({
    where: { organizerId },
    orderBy: { startDate: "desc" },
  });
  return events.map(prismaEventToRecord);
}

export async function getEventStats() {
  const [total, published, featured] = await Promise.all([
    prisma.event.count(),
    prisma.event.count({ where: { status: "published" } }),
    prisma.event.count({ where: { featured: true } }),
  ]);
  return { total, published, featured };
}

export async function getSeriesEvents(seriesId: string): Promise<EventRecord[]> {
  const events = await prisma.event.findMany({
    where: { seriesId, status: "published" },
    orderBy: { startDate: "asc" },
  });
  return events.map(prismaEventToRecord);
}

export async function createEventSeries(
  input: CreateEventInput & {
    seriesName: string;
    recurrenceRule: string;
    endDate?: string;
  },
  instances: Array<{ startDate: Date; endDate: Date | null }>,
) {
  const seriesId = `series-${Date.now().toString(36)}`;

  const events = await Promise.all(
    instances.map(async (inst, i) => {
      const baseId = slugify(input.title).slice(0, 40) || "evento";
      const id = `${baseId}-${seriesId}-${i}`;

      return prisma.event.create({
        data: {
          id,
          title: input.title.trim(),
          description: input.description.trim(),
          startDate: inst.startDate,
          endDate: inst.endDate,
          venue: input.venue.trim(),
          address: input.address.trim(),
          city: (input.city || "Forlì").trim(),
          category: input.category,
          organizer: (input.organizer || "Comunità PiazzaViva").trim(),
          organizerInfo: (input.organizerInfo || "Evento pubblicato tramite la community di PiazzaViva.").trim(),
          price:
            input.price === undefined || input.price === null || Number(input.price) === 0
              ? null
              : Number(input.price),
          image: input.image?.trim() || `${input.title} a ${input.venue}`,
          imageUrl: input.imageUrl?.trim() || null,
          latitude: input.latitude ?? 44.222,
          longitude: input.longitude ?? 12.041,
          capacity: input.capacity ?? null,
          organizerId: input.organizerId ?? null,
          seriesId,
          seriesName: input.seriesName,
          recurrenceRule: input.recurrenceRule,
        },
      });
    }),
  );

  return { seriesId, events: events.map(prismaEventToRecord) };
}

function buildSeriesEventData(
  input: CreateEventInput & { seriesName: string; recurrenceRule: string; seriesId?: string },
  instance: { startDate: Date; endDate: Date | null },
) {
  return {
    title: input.title.trim(),
    description: input.description.trim(),
    startDate: instance.startDate,
    endDate: instance.endDate,
    venue: input.venue.trim(),
    address: input.address.trim(),
    city: (input.city || "Forlì").trim(),
    category: input.category,
    organizer: (input.organizer || "Comunità PiazzaViva").trim(),
    organizerInfo: (input.organizerInfo || "Evento pubblicato tramite la community di PiazzaViva.").trim(),
    price:
      input.price === undefined || input.price === null || Number(input.price) === 0
        ? null
        : Number(input.price),
    image: input.image?.trim() || `${input.title} a ${input.venue}`,
    imageUrl: input.imageUrl?.trim() || null,
    latitude: input.latitude ?? 44.222,
    longitude: input.longitude ?? 12.041,
    capacity: input.capacity ?? null,
    organizerId: input.organizerId ?? null,
    seriesId: input.seriesId ?? null,
    seriesName: input.seriesName,
    recurrenceRule: input.recurrenceRule,
  };
}

function buildSeriesEventId(title: string, seriesId: string, index: number) {
  const baseId = slugify(title).slice(0, 40) || "evento";
  return `${baseId}-${seriesId}-${Date.now().toString(36)}-${index}`;
}

export async function syncEventSeriesFromAnchor(
  anchorId: string,
  input: CreateEventInput & {
    seriesName: string;
    recurrenceRule: string;
    organizerId?: string;
  },
) {
  const anchor = await prisma.event.findUnique({
    where: { id: anchorId },
  });

  if (!anchor) {
    throw new Error("Evento non trovato.");
  }

  const instances = generateSeriesDatesFromRule(
    new Date(input.startDate),
    input.endDate ? new Date(input.endDate) : null,
    input.recurrenceRule,
  );
  const seriesId = anchor.seriesId || `series-${Date.now().toString(36)}`;

  const futureSeriesEvents = anchor.seriesId
    ? await prisma.event.findMany({
        where: {
          seriesId: anchor.seriesId,
          startDate: { gte: anchor.startDate },
        },
        orderBy: { startDate: "asc" },
        include: {
          _count: {
            select: {
              tickets: true,
              attendances: true,
              comments: true,
              photos: true,
            },
          },
        },
      })
    : await prisma.event.findMany({
        where: { id: anchorId },
        include: {
          _count: {
            select: {
              tickets: true,
              attendances: true,
              comments: true,
              photos: true,
            },
          },
        },
      });

  const baseInput = {
    ...input,
    seriesId,
    organizerId: input.organizerId ?? anchor.organizerId ?? undefined,
  };

  const updatedEvents = [];

  for (const [index, instance] of instances.entries()) {
    const existing = futureSeriesEvents[index];
    const data = buildSeriesEventData(baseInput, instance);

    if (existing) {
      const updated = await prisma.event.update({
        where: { id: existing.id },
        data,
      });
      updatedEvents.push(updated);
    } else {
      const created = await prisma.event.create({
        data: {
          id: buildSeriesEventId(input.title, seriesId, index),
          ...data,
        },
      });
      updatedEvents.push(created);
    }
  }

  for (const staleEvent of futureSeriesEvents.slice(instances.length)) {
    const hasActivity =
      staleEvent._count.tickets > 0 ||
      staleEvent._count.attendances > 0 ||
      staleEvent._count.comments > 0 ||
      staleEvent._count.photos > 0;

    if (hasActivity) {
      await prisma.event.update({
        where: { id: staleEvent.id },
        data: { status: "cancelled" },
      });
    } else {
      await prisma.event.delete({ where: { id: staleEvent.id } });
    }
  }

  const anchorResult = updatedEvents.find((event) => event.id === anchorId) || updatedEvents[0];
  if (!anchorResult) {
    throw new Error("Non siamo riusciti ad aggiornare la serie.");
  }

  return {
    seriesId,
    events: updatedEvents.map(prismaEventToRecord),
    anchorEvent: prismaEventToRecord(anchorResult),
  };
}

/**
 * Fetch the "going" attendance count for a batch of events.
 * Returns a map of eventId → count. Events with zero attendances are omitted.
 *
 * @param eventIds - The list of event IDs to query.
 */
export async function getAttendanceCounts(eventIds: string[]): Promise<Record<string, number>> {
  if (eventIds.length === 0) return {};

  const rows = await prisma.eventAttendance.groupBy({
    by: ["eventId"],
    where: { eventId: { in: eventIds }, type: "going" },
    _count: { id: true },
  });

  return Object.fromEntries(rows.map((r) => [r.eventId, r._count.id]));
}

/**
 * Fetch the upcoming events that an authenticated user has marked as "going".
 * Only returns published events with a start date in the future.
 *
 * @param userId - The authenticated user's ID.
 * @param limit - Maximum number of events to return (default 6).
 */
export async function getUpcomingUserAttendances(
  userId: string,
  limit = 6,
): Promise<EventRecord[]> {
  const attendances = await prisma.eventAttendance.findMany({
    where: {
      userId,
      type: "going",
      event: {
        startDate: { gte: new Date() },
        status: "published",
      },
    },
    include: { event: true },
    orderBy: { event: { startDate: "asc" } },
    take: limit,
  });

  return attendances.map((a) => prismaEventToRecord(a.event));
}

