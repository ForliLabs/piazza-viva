import Image from "next/image";
import Link from "next/link";

import { getCategoryFallbackImage } from "@/lib/category-images";
import {
  formatEventCardDate,
  formatPrice,
  formatRelativeDay,
  getRelativeDayVariant,
  relativeDayBadgeStyles,
  getCategoryMeta,
  type EventRecord,
} from "@/lib/types";
import QuickSaveButton from "@/components/quick-save-button";

type EventCardProps = {
  event: EventRecord;
  showDescription?: boolean;
  attendanceCount?: number;
  /** Pre-fetched save state for the current user; passed through to QuickSaveButton. */
  initialSaved?: boolean;
};

export default function EventCard({
  event,
  showDescription = false,
  attendanceCount,
  initialSaved,
}: EventCardProps) {
  const category = getCategoryMeta(event.category);
  const displayImage = event.imageUrl || getCategoryFallbackImage(event.category, event.id);
  const relativeLabel = formatRelativeDay(event.startDate);
  const variant = getRelativeDayVariant(event.startDate);
  const sourceLabel =
    event.source === "scraped"
      ? "Importato"
      : event.source === "verified"
        ? "Verificato"
        : null;

  /**
   * Accessibility: the outer element is a plain `<div>` (not a `<Link>`) so
   * the QuickSaveButton is never a nested interactive control inside an anchor.
   *
   * Full-card keyboard/click navigation is provided by the stretched-link
   * pattern: the title `<Link>` carries the accessible name and its `::after`
   * pseudo-element (z-index: 10, via the .stretched-link CSS class) covers the
   * entire card. QuickSaveButton stays at z-20, remaining independently
   * tappable above the stretched-link overlay.
   */
  return (
    <div
      className="group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
    >
      <div
        className={`flex h-40 flex-col justify-between bg-gradient-to-br p-5 text-white ${category.gradient}`}
      >
        <div className="absolute inset-0 h-40">
          <div className="relative h-full w-full">
            <Image
              src={displayImage}
              alt={event.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
              className="rounded-t-[28px] object-cover"
            />
          </div>
          {event.imageUrl ? (
            <div className="absolute inset-0 rounded-t-[28px] bg-black/30" />
          ) : null}
        </div>
        {sourceLabel ? (
          <span className="relative z-10 w-fit rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] backdrop-blur-sm">
            {sourceLabel}
          </span>
        ) : <span className="relative z-10 h-7" aria-hidden="true" />}
        <p className="relative z-10 text-xs text-white/70">{event.venue}</p>
        {/*
          QuickSaveButton sits at z-20, above the stretched-link ::after at z-10,
          so it remains an independent tap target regardless of card-link clicks.
        */}
        <div className="absolute right-3 top-3 z-20">
          <QuickSaveButton eventId={event.id} eventTitle={event.title} initialSaved={initialSaved} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${category.badge}`}
          >
            {category.label}
          </span>
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-semibold text-zinc-700">
            {formatPrice(event.price)}
          </span>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${relativeDayBadgeStyles[variant]}`}
          >
            {relativeLabel}
          </span>
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-zinc-950 transition group-hover:text-rose-700">
            {/*
              Stretched link: this anchor is the sole interactive element that
              represents the card navigation. The .stretched-link CSS class adds
              an ::after pseudo-element covering the full card (inset-0, z-10),
              making every non-interactive part of the card a click target.
              The accessible name is derived from the visible title text.
            */}
            <Link
              href={`/events/${event.id}`}
              className="stretched-link rounded-sm focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {event.title}
            </Link>
          </h3>
          <p className="text-sm font-medium text-zinc-700">
            {formatEventCardDate(event.startDate)}
          </p>
          <p className="text-sm text-zinc-600">
            {event.venue} · {event.city}
          </p>
          {showDescription ? (
            <p className="line-clamp-3 text-sm leading-6 text-zinc-600">
              {event.description}
            </p>
          ) : null}
        </div>

        <div className={`mt-auto flex items-center gap-2 pt-2 ${attendanceCount != null && attendanceCount >= 3 ? "justify-between" : "justify-start"}`}>
          <span className="text-sm font-semibold text-rose-700" aria-hidden="true">
            Scopri l&apos;evento →
          </span>
          {attendanceCount != null && attendanceCount >= 3 ? (
            <span className="flex items-center gap-1 text-xs font-medium text-zinc-500">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
              </svg>
              {attendanceCount} partecipanti
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

