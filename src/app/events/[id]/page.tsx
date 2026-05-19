import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import EventActions from "@/components/event-actions";
import EventCard from "@/components/event-card";
import EventDetailMap from "@/components/event-detail-map";
import EventHeroImage from "@/components/event-hero-image";
import StickyMobileEventBar from "@/components/sticky-mobile-event-bar";
import TicketForm from "@/components/ticket-form";
import WaitlistButton from "@/components/waitlist-button";
import ShareButtons from "@/components/share-buttons";
import LiveEventStatus from "@/components/live-event-status";
import CommentThread from "@/components/comment-thread";
import WhosGoing from "@/components/whos-going";
import AddToCalendar from "@/components/add-to-calendar";
import FollowButton from "@/components/follow-button";
import { EventJsonLd, BreadcrumbJsonLd } from "@/components/json-ld";
import {
  getCurrentUser,
  getUserSavedEventIds,
} from "@/lib/auth";
import { getCategoryFallbackImage } from "@/lib/category-images";
import { isFollowing } from "@/lib/social";
import {
  formatEventSchedule,
  formatPrice,
  getCategoryMeta,
  getEventById,
  getRelatedEvents,
  getSeriesEvents,
  getAttendanceCounts,
} from "@/lib/data";
import { describeRecurrenceRule } from "@/lib/recurrence";
import { getEventCapacityInfo } from "@/lib/waitlist";
type EventDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    payment?: string | string[];
  }>;
};

function readSingleParam(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: EventDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const event = await getEventById(id);
  if (!event) return { title: "Evento non trovato" };

  const ogUrl = `/api/og?id=${event.id}`;
  return {
    title: `${event.title} — PiazzaViva`,
    description: event.description.slice(0, 160),
    openGraph: {
      title: event.title,
      description: event.description.slice(0, 160),
      images: [{ url: ogUrl, width: 1200, height: 630 }],
      type: "website",
      locale: "it_IT",
    },
    twitter: {
      card: "summary_large_image",
      title: event.title,
      description: event.description.slice(0, 160),
      images: [ogUrl],
    },
  };
}

export default async function EventDetailPage({ params, searchParams }: EventDetailPageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const event = await getEventById(id);

  if (!event) {
    notFound();
  }

  // Parallelise independent data fetches — event is required first since its
  // fields (category, seriesId, organizerId) drive the other queries.
  const [relatedEvents, seriesEvents, user, capacityInfo] = await Promise.all([
    getRelatedEvents(event.id, event.category, 3),
    event.seriesId ? getSeriesEvents(event.seriesId) : Promise.resolve([] as Awaited<ReturnType<typeof getSeriesEvents>>),
    getCurrentUser(),
    getEventCapacityInfo(event.id),
  ]);

  // Second parallel round: attendance counts (needs relatedEvents) + follow state + saved state (needs user)
  const relatedIds = relatedEvents.map((e) => e.id);
  const [relatedAttendanceCounts, organizerFollowing, savedEventIds] = await Promise.all([
    getAttendanceCounts(relatedIds),
    user && event.organizerId
      ? isFollowing(user.id, "organizer", event.organizerId)
      : Promise.resolve(false),
    user ? getUserSavedEventIds(user.id, relatedIds) : Promise.resolve(new Set<string>()),
  ]);

  const category = getCategoryMeta(event.category);
  const isPastEvent = new Date(event.startDate) < new Date();
  const isSoldOut = !isPastEvent && capacityInfo.capacity !== null && capacityInfo.available === 0;
  const paymentState = readSingleParam(query.payment);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-6 py-10 lg:px-8 lg:py-14">
      <EventJsonLd
        event={event}
        url={`${process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it"}/events/${event.id}`}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it" },
          { name: "Eventi", url: `${process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it"}/events` },
          { name: event.title, url: `${process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it"}/events/${event.id}` },
        ]}
      />
      <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[36px] bg-white p-8 shadow-sm ring-1 ring-zinc-200 lg:p-10">
          <div className="flex flex-wrap gap-3">
            <span className={`rounded-full border px-3 py-1 text-sm font-semibold ${category.badge}`}>
              {category.label}
            </span>
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-sm font-semibold text-zinc-700">
              {formatPrice(event.price)}
            </span>
          </div>

          <div className="mt-6 space-y-5">
            <h1 className="text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">
              {event.title}
            </h1>

            {/*
              Mobile-only: a single honest scroll CTA placed near the top of
              the page so the primary action area is reachable in one tap.
              Two separate buttons previously both targeted #event-actions,
              creating an ambiguous "Partecipa / Mi interessa" choice that did
              not reflect the actual diversity of actions below (ticket, RSVP,
              save…).  A single CTA with accurate copy removes the false promise.
              Hidden on md+ where EventActions is already above the fold.
            */}
            {!isPastEvent ? (
              <div className="md:hidden">
                <a
                  href="#event-actions"
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
                >
                  Scegli come partecipare
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </a>
              </div>
            ) : null}

            {/* Mobile-only: image preview early for context */}
            <EventHeroImage
              imageUrl={event.imageUrl}
              fallbackImage={getCategoryFallbackImage(event.category, event.id)}
              imageAlt={event.image}
              gradient={category.gradient}
              sizes="100vw"
              variant="mobile"
            />

            <div className="grid gap-4 text-sm text-zinc-600 sm:grid-cols-2">
              <div className="rounded-[24px] bg-zinc-50 p-4">
                <p className="font-semibold text-zinc-950">Quando</p>
                <p className="mt-2 leading-6">{formatEventSchedule(event)}</p>
              </div>
              <div className="rounded-[24px] bg-zinc-50 p-4">
                <p className="font-semibold text-zinc-950">Dove</p>
                <p className="mt-2 leading-6">
                  {event.venue}
                  <br />
                  {event.address}, {event.city}
                </p>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${event.address}, ${event.city}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-800"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                  </svg>
                  Indicazioni stradali
                </a>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-6">
            {paymentState === "success" ? (
              <div
                className="rounded-[28px] border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm leading-6 text-emerald-900"
                role="status"
              >
                <p className="font-semibold">Pagamento completato.</p>
                <p className="mt-1">
                  La prenotazione è stata registrata. {user
                    ? "Ritrovi il biglietto nella sezione dedicata del tuo profilo."
                    : "Se hai completato l'acquisto da ospite, conserva il codice mostrato nella tua sessione attuale."}
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {user ? (
                    <Link
                      href="/profile#tickets"
                      className="rounded-full border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
                    >
                      Apri i tuoi biglietti
                    </Link>
                  ) : null}
                  <a
                    href="#ticket-booking"
                    className="rounded-full border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
                  >
                    Vai al riepilogo ticket
                  </a>
                </div>
              </div>
            ) : null}
            {paymentState === "cancelled" ? (
              <div
                className="rounded-[28px] border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-6 text-amber-900"
                role="status"
              >
                <p className="font-semibold">Checkout interrotto.</p>
                <p className="mt-1">
                  Nessun pagamento è stato confermato. Puoi rivedere i dettagli qui sotto e riprovare quando vuoi.
                </p>
                <a
                  href="#ticket-booking"
                  className="mt-3 inline-flex rounded-full border border-amber-200 bg-white px-4 py-2 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
                >
                  Torna alla biglietteria
                </a>
              </div>
            ) : null}
            {!isPastEvent && capacityInfo.capacity !== null ? (
              <div
                className={`rounded-[28px] border px-5 py-5 ${
                  isSoldOut
                    ? "border-amber-200 bg-amber-50"
                    : "border-zinc-200 bg-zinc-50"
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-700">
                      Disponibilità
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-zinc-950">
                      {isSoldOut ? "Posti terminati" : `${capacityInfo.available} posti ancora disponibili`}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-zinc-600">
                      {isSoldOut
                        ? "La biglietteria è stata chiusa prima del form per evitare tentativi destinati a fallire."
                        : "La disponibilità si aggiorna in tempo reale in base ai ticket già emessi e ai check-in."}
                    </p>
                  </div>
                  <div className="rounded-[24px] bg-white px-4 py-4 text-sm text-zinc-700 shadow-sm ring-1 ring-zinc-200/70">
                    <p className="font-medium text-zinc-500">Occupazione</p>
                    <p className="mt-1 text-2xl font-semibold text-zinc-950">
                      {capacityInfo.sold}/{capacityInfo.capacity}
                    </p>
                  </div>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/80">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isSoldOut ? "bg-amber-500" : "bg-rose-600"
                    }`}
                    style={{ width: `${capacityInfo.percentage}%` }}
                  />
                </div>
              </div>
            ) : null}
            <LiveEventStatus eventId={event.id} />
            {/* id="event-actions" is the anchor target for the mobile quick-CTA buttons above */}
            <div id="event-actions">
              <EventActions eventId={event.id} isPastEvent={isPastEvent} />
            </div>
            {/* Sentinel: StickyMobileEventBar observes this to know when actions are off-screen */}
            <div id="event-actions-sentinel" aria-hidden="true" />
            <ShareButtons
              title={event.title}
              url={`${process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it"}/events/${event.id}`}
              description={event.description.slice(0, 160)}
              eventId={event.id}
            />
            <AddToCalendar
              eventId={event.id}
              title={event.title}
              startDate={event.startDate}
              endDate={event.endDate}
              venue={event.venue}
              address={event.address}
              city={event.city}
              description={event.description}
              latitude={event.latitude}
              longitude={event.longitude}
            />
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold text-zinc-950">Descrizione</h2>
              <p className="text-base leading-8 text-zinc-600">{event.description}</p>
            </div>
            <div className="rounded-[28px] border border-zinc-200 bg-[#fff8ef] p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-700">
                    Organizzazione
                  </p>
                  <h3 className="mt-3 text-xl font-semibold text-zinc-950">
                    {event.organizer}
                  </h3>
                </div>
                {event.organizerId && (
                  <FollowButton targetType="organizer" targetId={event.organizerId} initialFollowing={organizerFollowing} compact />
                )}
              </div>
              <p className="mt-3 text-sm leading-6 text-zinc-600">
                {event.organizerInfo}
              </p>
            </div>
            {event.seriesId && event.seriesName && (
              <div className="rounded-[28px] border border-zinc-200 bg-zinc-50 p-6">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">
                  Parte di una serie
                </p>
                <h3 className="mt-3 text-xl font-semibold text-zinc-950">
                  {event.seriesName}
                </h3>
                {event.recurrenceRule ? (
                  <p className="mt-2 text-sm text-zinc-600">
                    {describeRecurrenceRule(event.recurrenceRule)}
                  </p>
                ) : null}
                {seriesEvents.length > 1 && (
                  <div className="mt-3 space-y-1">
                    {seriesEvents.slice(0, 5).map((se) => (
                      <a
                        key={se.id}
                        href={`/events/${se.id}`}
                        className={`block text-sm ${se.id === event.id ? "font-semibold text-rose-700" : "text-zinc-600 hover:text-zinc-950"}`}
                      >
                        {se.id === event.id ? "▸ " : ""}
                        {formatEventSchedule(se)}
                      </a>
                    ))}
                    {seriesEvents.length > 5 && (
                      <p className="text-xs text-zinc-400">+{seriesEvents.length - 5} altre date</p>
                    )}
                  </div>
                )}
              </div>
            )}
            <div id="ticket-booking">
              {isSoldOut ? (
                <div className="space-y-4 rounded-[28px] border border-amber-200 bg-amber-50 p-8">
                  <div className="space-y-2">
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-amber-800">
                      Biglietteria chiusa
                    </p>
                    <h3 className="text-xl font-semibold text-zinc-950">
                      I posti disponibili sono terminati
                    </h3>
                    <p className="text-sm leading-6 text-amber-900/90">
                      Non mostriamo più il form di prenotazione finché non si libera un posto. Puoi però entrare in lista d&apos;attesa per essere avvisato appena la disponibilità cambia.
                    </p>
                  </div>
                  <WaitlistButton eventId={event.id} isSoldOut={isSoldOut} />
                </div>
              ) : (
                <TicketForm eventId={event.id} eventTitle={event.title} price={event.price} isPastEvent={isPastEvent} />
              )}
            </div>
            <WhosGoing eventId={event.id} />
            <CommentThread eventId={event.id} />
            <div className="rounded-[28px] border border-zinc-200 bg-zinc-50 p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-700">Memoria culturale della città</p>
              <h3 className="mt-3 text-xl font-semibold text-zinc-950">Archivio narrativo dell&apos;evento</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                {isPastEvent
                  ? "L'evento è già entrato nell'archivio: rileggi highlights, momenti chiave e memoria condivisa."
                  : "La memory card si aggiornerà con foto, commenti e check-in non appena l'evento sarà concluso."}
              </p>
              <Link href={`/events/${event.id}/memory`} className="mt-4 inline-flex rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800">
                Apri memory card
              </Link>
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <EventHeroImage
            imageUrl={event.imageUrl}
            fallbackImage={getCategoryFallbackImage(event.category, event.id)}
            imageAlt={event.image}
            gradient={category.gradient}
            sizes="(max-width: 1024px) 100vw, 40vw"
            variant="desktop"
          />

          <div className="rounded-[36px] border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-700">
                  Mappa
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-zinc-950">
                  Dove si svolge
                </h2>
              </div>
            </div>
            <div className="mt-5">
              <EventDetailMap
                latitude={event.latitude}
                longitude={event.longitude}
                venueName={event.venue}
                address={event.address}
                city={event.city}
              />
            </div>
          </div>

          <div className="rounded-[36px] border border-zinc-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-700">
              Continua a esplorare
            </p>
            <div className="mt-4 flex flex-col gap-3 text-sm font-semibold text-zinc-800">
              <Link href="/events" className="rounded-full border border-zinc-200 px-4 py-3 hover:bg-zinc-50">
                Torna alla lista eventi
              </Link>
              <Link href="/calendar" className="rounded-full border border-zinc-200 px-4 py-3 hover:bg-zinc-50">
                Apri il calendario del mese
              </Link>
              <Link href="/feed" className="rounded-full border border-zinc-200 px-4 py-3 hover:bg-zinc-50">
                Apri il feed locale
              </Link>
            </div>
          </div>
        </aside>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-950">
            Eventi correlati
          </h2>
          <Link href="/events" className="text-sm font-semibold text-rose-700">
            Vedi tutto →
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {relatedEvents.map((relatedEvent) => (
            <EventCard
              key={relatedEvent.id}
              event={relatedEvent}
              attendanceCount={relatedAttendanceCounts[relatedEvent.id]}
              initialSaved={savedEventIds.has(relatedEvent.id)}
            />
          ))}
        </div>
      </section>

      {/* Mobile-only sticky action bar — appears when EventActions scrolls above viewport */}
      <StickyMobileEventBar eventId={event.id} isPastEvent={isPastEvent} />
    </div>
  );
}
