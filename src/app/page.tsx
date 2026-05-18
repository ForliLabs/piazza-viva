import Link from "next/link";

import DigestSection from "@/components/digest-section";
import EventCard from "@/components/event-card";
import RecommendedEvents from "@/components/recommended-events";
import { WebsiteJsonLd } from "@/components/json-ld";
import { getCurrentUser, getUserSavedEventIds } from "@/lib/auth";
import { categoryMeta, getFeaturedEvents, getWeekendEvents, getAllEvents, getEventCounts, filterEvents, getAttendanceCounts, getUpcomingUserAttendances } from "@/lib/data";
import { generateDigest } from "@/lib/digest";

export const dynamic = "force-dynamic";

const showcaseCategories = [
  "cultura",
  "musica",
  "cibo",
  "sport",
  "universita",
  "famiglia",
  "tradizione",
  "social",
] as const;

export default async function Home() {
  const [featuredEvents, digest, user, weekendEvents, allEvents] = await Promise.all([
    getFeaturedEvents(6),
    generateDigest(),
    getCurrentUser(),
    getWeekendEvents(6),
    getAllEvents(),
  ]);

  // For authenticated users: fetch upcoming events they've RSVP'd "going" to
  const upcomingUserEvents = user ? await getUpcomingUserAttendances(user.id) : [];

  const categoryCounts = getEventCounts(allEvents);
  const todayCount = filterEvents(allEvents, "tutti", "oggi").length;
  const onboardingHref = user ? "/profile" : "/auth/register";

  // Batch attendance counts for the featured/weekend event cards
  const featuredIds = featuredEvents.map((e) => e.id);
  const weekendIds = weekendEvents.map((e) => e.id);
  const upcomingIds = upcomingUserEvents.map((e) => e.id);
  const allCardIds = [...new Set([...featuredIds, ...weekendIds, ...upcomingIds])];
  const [attendanceCounts, savedEventIds] = await Promise.all([
    getAttendanceCounts(allCardIds),
    user ? getUserSavedEventIds(user.id, allCardIds) : Promise.resolve(new Set<string>()),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-20 px-6 py-10 lg:px-8 lg:py-16">
      <WebsiteJsonLd />
      <section className="grid gap-10 rounded-[40px] bg-zinc-950 px-8 py-12 text-white shadow-2xl lg:grid-cols-[1.2fr_0.8fr] lg:px-12 lg:py-16">
        <div className="space-y-8">
          <div className="inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white/80 backdrop-blur">
            Forlì, eventi selezionati ogni giorno
          </div>
          <div className="space-y-5">
            <h1 className="max-w-3xl text-5xl font-semibold tracking-tight sm:text-6xl">
              Non perderti nulla a Forlì
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-zinc-300 sm:text-xl">
              Ogni evento, festival e momento della tua città, in un&apos;unica app.
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
            <Link
              href="/events"
              className="rounded-full bg-white px-6 py-3 text-center text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100"
            >
              Scopri gli eventi
            </Link>
            <Link
              href="/calendar"
              className="rounded-full border border-white/20 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Apri il calendario
            </Link>
            <Link
              href={onboardingHref}
              className="rounded-full border border-white/20 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-white/10"
            >
              {user ? "Personalizza PiazzaViva" : "Inizia in 3 mosse"}
            </Link>
          </div>
        </div>

        <div className="grid gap-4 rounded-[32px] bg-white/5 p-5 backdrop-blur">
          <div className="rounded-[28px] border border-white/10 bg-white/8 p-5">
            <p className="text-sm text-white/70">In arrivo oggi</p>
            <p className="mt-2 text-3xl font-semibold">{todayCount} {todayCount === 1 ? "evento" : "eventi"}</p>
            <p className="mt-3 text-sm leading-6 text-white/75">
              Concerti, mercati, mostre e appuntamenti universitari già pronti da vivere tra centro storico, campus e quartieri.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {featuredEvents.slice(0, 4).map((event) => (
              <Link
                key={event.id}
                href={`/events/${event.id}`}
                className="rounded-[24px] border border-white/10 bg-white/8 p-4 transition hover:border-white/20 hover:bg-white/15"
              >
                <p className="text-xs uppercase tracking-[0.24em] text-white/50">
                  {categoryMeta[event.category].label}
                </p>
                <p className="mt-2 text-base font-semibold leading-6">{event.title}</p>
                <p className="mt-2 text-sm text-white/70">{event.venue}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {upcomingUserEvents.length > 0 ? (
        /* Authenticated users with upcoming RSVP'd events see their personal agenda */
        <section className="space-y-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-3">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
                I tuoi prossimi eventi
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-zinc-950">
                Ciao{user?.name ? `, ${user.name.split(" ")[0]}` : ""}! Ecco dove sarai presto
              </h2>
              <p className="max-w-2xl text-sm leading-6 text-zinc-600">
                Gli eventi che hai salvato come &ldquo;Partecipo&rdquo; ti aspettano.
              </p>
            </div>
            <Link
              href="/profile"
              className="rounded-full border border-zinc-300 px-6 py-3 text-center text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
            >
              Il tuo profilo →
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {upcomingUserEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                showDescription
                attendanceCount={attendanceCounts[event.id]}
                initialSaved={savedEventIds.has(event.id)}
              />
            ))}
          </div>
          <div className="flex justify-center">
            <Link
              href="/events"
              className="rounded-full border border-zinc-300 px-6 py-3 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
            >
              Scopri altri eventi →
            </Link>
          </div>
        </section>
      ) : user ? (
        /* Authenticated user with no upcoming RSVPs — empty agenda state */
        <section className="rounded-[36px] border border-dashed border-zinc-300 bg-white px-8 py-12 shadow-sm lg:px-12">
          <div className="flex flex-col items-center gap-6 text-center sm:gap-8">
            <div className="text-5xl" aria-hidden="true">📅</div>
            <div className="space-y-3">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
                Nessun evento in agenda
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-zinc-950">
                Ciao{user.name ? `, ${user.name.split(" ")[0]}` : ""}! La tua agenda è ancora libera
              </h2>
              <p className="mx-auto max-w-xl text-sm leading-7 text-zinc-600">
                Segna il prossimo evento come &ldquo;Partecipo&rdquo; e lo troverai qui ogni volta che torni.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/events"
                className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
              >
                Scopri gli eventi
              </Link>
              <Link
                href="/profile"
                className="rounded-full border border-zinc-300 px-6 py-3 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
              >
                Il tuo profilo →
              </Link>
            </div>
          </div>
        </section>
      ) : (
        /* Onboarding CTA for guests */
        <section className="rounded-[36px] border border-zinc-200 bg-white px-8 py-10 shadow-sm lg:px-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
                Primo accesso
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-zinc-950">
                Inizia a usare PiazzaViva in tre mosse
              </h2>
              <p className="max-w-2xl text-sm leading-7 text-zinc-600">
                La piattaforma funziona meglio quando ti accompagna dal primo click: account, preferenze e primi eventi da salvare.
              </p>
            </div>
            <Link
              href={onboardingHref}
              className="rounded-full bg-zinc-950 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Crea il tuo account
            </Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Crea il tuo account",
                body: "Registrati in meno di un minuto per salvare preferenze, seguire luoghi e gestire i tuoi eventi.",
              },
              {
                step: "02",
                title: "Scegli i tuoi interessi",
                body: "Seleziona musica, cultura, cibo, sport e altro per ricevere suggerimenti utili invece di un catalogo generico.",
              },
              {
                step: "03",
                title: "Salva e condividi gli eventi",
                body: "Segna “Partecipo” o “Mi interessa”, aggiungi al calendario e resta sincronizzato con la tua settimana.",
              },
            ].map((item) => (
              <article key={item.step} className="rounded-[28px] bg-zinc-50 p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-400">Step {item.step}</p>
                <h3 className="mt-3 text-xl font-semibold text-zinc-950">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-zinc-600">{item.body}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
              Categorie in primo piano
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-zinc-950">
              La città cambia ritmo ogni giorno
            </h2>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-zinc-600">
            PiazzaViva mette insieme il meglio di Forlì: luoghi iconici, appuntamenti di quartiere e nuove occasioni per incontrarsi.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-4">
          {showcaseCategories.map((category) => (
            <Link
              key={category}
              href={`/events?category=${category}`}
              className="group rounded-[30px] border border-zinc-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:border-zinc-300"
            >
              <div
                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${categoryMeta[category].badge}`}
              >
                {categoryMeta[category].label}
              </div>
              <h3 className="mt-4 text-xl font-semibold text-zinc-950 transition group-hover:text-rose-700">
                {categoryMeta[category].label}
              </h3>
              <p className="mt-3 text-sm leading-6 text-zinc-600">
                {categoryMeta[category].description}
              </p>
              <p className="mt-2 text-xs font-semibold text-zinc-400">
                {categoryCounts[category] ?? 0} eventi in arrivo
              </p>
              <p className="mt-3 text-sm font-semibold text-rose-700 transition group-hover:translate-x-1">
                Esplora →
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-8">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
            {digest.tonight.title}
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-950">
            Cosa fare adesso a Forlì
          </h2>
        </div>
        <DigestSection
          title={digest.tonight.title}
          events={digest.tonight.events}
          emptyMessage="Nessun evento in programma per stasera. Controlla il weekend!"
        />
        {!digest.weekend.empty ? (
          <DigestSection
            title={digest.weekend.title}
            events={digest.weekend.events}
            emptyMessage=""
          />
        ) : null}
      </section>

      {weekendEvents.length > 0 && (
        <section className="space-y-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-3">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
                Questo Weekend
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-zinc-950">
                Cosa fare nel fine settimana
              </h2>
            </div>
            <Link href="/events?date=weekend" className="text-sm font-semibold text-rose-700">
              Tutti gli eventi del weekend →
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {weekendEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                showDescription
                attendanceCount={attendanceCounts[event.id]}
                initialSaved={savedEventIds.has(event.id)}
              />
            ))}
          </div>
        </section>
      )}

      <RecommendedEvents />

      <section className="space-y-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
              In arrivo
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950">
              Eventi selezionati per la prossima settimana
            </h2>
          </div>
          <Link href="/events" className="text-sm font-semibold text-rose-700">
            Vai a tutti gli eventi →
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {featuredEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              showDescription
              attendanceCount={attendanceCounts[event.id]}
              initialSaved={savedEventIds.has(event.id)}
            />
          ))}
        </div>
      </section>

      <section className="rounded-[36px] border border-zinc-200 bg-white px-8 py-10 shadow-sm lg:flex lg:items-center lg:justify-between lg:px-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
            Pronto a uscire?
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-950">
            Apri la mappa degli eventi e scegli come vivere la tua settimana.
          </h2>
        </div>
        <div className="mt-6 lg:mt-0">
          <Link
            href="/map"
            className="inline-flex rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            Apri la mappa
          </Link>
        </div>
      </section>
    </div>
  );
}
