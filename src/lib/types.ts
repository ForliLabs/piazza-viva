/**
 * @module types
 * Shared TypeScript types and constants for PiazzaViva.
 *
 * Contains the canonical definitions for event categories, event records,
 * category metadata (labels, colors, gradients), and Italian date formatters.
 * These types are used across both server and client code.
 */

/** Valid event category slugs. Used throughout the platform for filtering and classification. */
export type EventCategory =
  | "cultura"
  | "musica"
  | "cibo"
  | "sport"
  | "universita"
  | "famiglia"
  | "tradizione"
  | "social";

/** Serialized event record used in API responses and component props. */
export type EventRecord = {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate?: string;
  venue: string;
  address: string;
  city: string;
  category: EventCategory;
  organizer: string;
  organizerInfo: string;
  price: number | null;
  image: string;
  imageUrl?: string | null;
  featured?: boolean;
  latitude: number;
  longitude: number;
  status?: string;
  source?: string;
  capacity?: number | null;
  organizerId?: string | null;
  seriesId?: string | null;
  seriesName?: string | null;
  recurrenceRule?: string | null;
  rejectionCategory?: string | null;
  rejectionReason?: string | null;
  stripePaymentId?: string | null;
  stripeSessionId?: string | null;
};

/** Input shape for creating a new event. */
export type CreateEventInput = {
  title: string;
  description: string;
  startDate: string;
  endDate?: string;
  venue: string;
  address: string;
  city?: string;
  category: EventCategory;
  organizer?: string;
  organizerInfo?: string;
  price?: number | null;
  image?: string;
  imageUrl?: string;
  latitude?: number;
  longitude?: number;
  capacity?: number;
  organizerId?: string;
  seriesName?: string;
  recurrenceRule?: string;
};

/**
 * Category metadata including Italian labels, descriptions, Tailwind badge classes,
 * and gradient color schemes for visual differentiation.
 */
export const categoryMeta: Record<
  EventCategory,
  { label: string; description: string; badge: string; gradient: string }
> = {
  cultura: {
    label: "Cultura",
    description: "Mostre, visite guidate e appuntamenti tra arte e patrimonio.",
    badge: "border-amber-200 bg-amber-50 text-amber-900",
    gradient: "from-amber-500 via-orange-400 to-rose-400",
  },
  musica: {
    label: "Musica",
    description: "Concerti, festival e serate da vivere in piazza.",
    badge: "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-900",
    gradient: "from-fuchsia-500 via-violet-500 to-indigo-500",
  },
  cibo: {
    label: "Cibo & Vino",
    description: "Mercati, degustazioni e sapori autentici di Romagna.",
    badge: "border-orange-200 bg-orange-50 text-orange-900",
    gradient: "from-orange-500 via-amber-500 to-yellow-400",
  },
  sport: {
    label: "Sport",
    description: "Corse, tornei e attività all'aria aperta in città.",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-900",
    gradient: "from-emerald-500 via-lime-500 to-teal-400",
  },
  universita: {
    label: "Università",
    description: "Campus life, orientamento e incontri per studenti.",
    badge: "border-sky-200 bg-sky-50 text-sky-900",
    gradient: "from-sky-500 via-cyan-500 to-blue-500",
  },
  famiglia: {
    label: "Famiglia",
    description: "Laboratori, cinema e attività pensate per tutte le età.",
    badge: "border-rose-200 bg-rose-50 text-rose-900",
    gradient: "from-rose-500 via-pink-500 to-orange-400",
  },
  tradizione: {
    label: "Tradizione",
    description: "Feste popolari, rievocazioni e rituali del territorio.",
    badge: "border-red-200 bg-red-50 text-red-900",
    gradient: "from-red-500 via-orange-500 to-amber-500",
  },
  social: {
    label: "Socialità",
    description: "Incontri, aperitivi e momenti per conoscere la città.",
    badge: "border-stone-200 bg-stone-50 text-stone-900",
    gradient: "from-stone-700 via-stone-500 to-zinc-400",
  },
};

// Pure formatting functions (safe for client components)

const dateFormatter = new Intl.DateTimeFormat("it-IT", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

const shortDateFormatter = new Intl.DateTimeFormat("it-IT", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

const timeFormatter = new Intl.DateTimeFormat("it-IT", {
  hour: "2-digit",
  minute: "2-digit",
});

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Get metadata for a category slug.
 * @param category - The category slug.
 * @returns Object with `label`, `description`, `badge` class, and `gradient`.
 */
export function getCategoryMeta(category: EventCategory) {
  return categoryMeta[category];
}

/**
 * Format a date string as a full Italian date/time (e.g., "Sabato 15 luglio, 20:00").
 * @param date - ISO date string.
 * @returns Capitalized Italian date string.
 */
export function formatEventDateTime(date: string) {
  return capitalize(dateFormatter.format(new Date(date)));
}

/**
 * Format a date for compact event card display (e.g., "15 lug, 20:00").
 * @param date - ISO date string.
 */
export function formatEventCardDate(date: string) {
  return capitalize(shortDateFormatter.format(new Date(date)).replace(".", ""));
}

export function formatEventTime(date: string) {
  return timeFormatter.format(new Date(date));
}

/**
 * Format a full event schedule, handling single-day and multi-day events.
 * - Same day: "Sabato 15 luglio · 20:00-23:00"
 * - Multi-day: "Sabato 15 luglio, 20:00 → Domenica 16 luglio, 18:00"
 * @param event - An event record with `startDate` and optional `endDate`.
 */
export function formatEventSchedule(event: EventRecord) {
  const start = new Date(event.startDate);

  if (!event.endDate) {
    return formatEventDateTime(event.startDate);
  }

  const end = new Date(event.endDate);
  const sameDay =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate();

  if (sameDay) {
    return `${capitalize(
      new Intl.DateTimeFormat("it-IT", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(start),
    )} · ${formatEventTime(event.startDate)}-${formatEventTime(event.endDate)}`;
  }

  return `${formatEventDateTime(event.startDate)} → ${formatEventDateTime(
    event.endDate,
  )}`;
}

/**
 * Format a price for display. Returns "Gratis" for free events.
 * @param price - The price in euros, or `null` for free.
 * @returns Formatted price string (e.g., "€ 15" or "Gratis").
 */
export function formatPrice(price: number | null) {
  if (price === null || price === 0) {
    return "Gratis";
  }

  return `€ ${price.toFixed(Number.isInteger(price) ? 0 : 2)}`;
}

const italianDays = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];

/** Temporal bucket for styling relative day badges. */
export type RelativeDayVariant = "today" | "tomorrow" | "week" | "future" | "past";

/**
 * Extract year/month(1-indexed)/day/hour components of a Date in the Europe/Rome
 * timezone, regardless of the server's local timezone.  This ensures relative-day
 * logic is always evaluated from a Roman citizen's perspective.
 */
function getRomeComponents(date: Date): { year: number; month: number; day: number; hour: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Rome",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    hour12: false,
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);

  return {
    year: get("year"),
    month: get("month"),        // 1-indexed
    day: get("day"),
    hour: get("hour") % 24,    // hour12:false may produce 24 at midnight
  };
}

/**
 * Return a human-friendly Italian relative day label for an event date.
 *
 * All day/hour comparisons are performed in the Europe/Rome timezone so that
 * results are stable regardless of the server's local timezone.
 *
 * Examples: "Oggi pomeriggio", "Domani sera", "Sabato", "Tra 3 giorni", "Concluso".
 * @param dateStr - ISO date string of the event.
 * @param now - Reference "now" date (defaults to `new Date()`).
 */
export function formatRelativeDay(dateStr: string, now: Date = new Date()): string {
  const date = new Date(dateStr);

  const nowRome = getRomeComponents(now);
  const dateRome = getRomeComponents(date);

  // Use UTC midnight values so the diff is purely calendar-day based
  const nowMidnight = Date.UTC(nowRome.year, nowRome.month - 1, nowRome.day);
  const dateMidnight = Date.UTC(dateRome.year, dateRome.month - 1, dateRome.day);
  const diffDays = Math.round((dateMidnight - nowMidnight) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return "Concluso";

  const hour = dateRome.hour;
  const timeOfDay = hour < 12 ? "mattina" : hour < 18 ? "pomeriggio" : "sera";

  if (diffDays === 0) return `Oggi ${timeOfDay}`;
  if (diffDays === 1) return `Domani ${timeOfDay}`;
  if (diffDays <= 6) {
    // Derive the day-of-week in Rome by creating a UTC noon proxy for that Rome date
    const romeNoon = new Date(Date.UTC(dateRome.year, dateRome.month - 1, dateRome.day, 12));
    return italianDays[romeNoon.getUTCDay()];
  }
  return `Tra ${diffDays} giorni`;
}

/**
 * Determine the temporal variant for an event date, used for badge styling.
 * All comparisons use the Europe/Rome timezone.
 * @param dateStr - ISO date string of the event.
 * @param now - Reference "now" date (defaults to `new Date()`).
 */
export function getRelativeDayVariant(dateStr: string, now: Date = new Date()): RelativeDayVariant {
  const date = new Date(dateStr);

  const nowRome = getRomeComponents(now);
  const dateRome = getRomeComponents(date);

  const nowMidnight = Date.UTC(nowRome.year, nowRome.month - 1, nowRome.day);
  const dateMidnight = Date.UTC(dateRome.year, dateRome.month - 1, dateRome.day);
  const diffDays = Math.round((dateMidnight - nowMidnight) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return "past";
  if (diffDays === 0) return "today";
  if (diffDays === 1) return "tomorrow";
  if (diffDays <= 6) return "week";
  return "future";
}

/** Tailwind classes for each relative day variant badge. */
export const relativeDayBadgeStyles: Record<RelativeDayVariant, string> = {
  today: "border-emerald-200 bg-emerald-50 text-emerald-800",
  tomorrow: "border-sky-200 bg-sky-50 text-sky-800",
  week: "border-violet-200 bg-violet-50 text-violet-800",
  future: "border-zinc-200 bg-zinc-50 text-zinc-600",
  past: "border-zinc-200 bg-zinc-100 text-zinc-400",
};
