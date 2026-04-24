import Link from "next/link";

import EventCard from "@/components/event-card";
import DigestSection from "@/components/digest-section";
import RecommendedEvents from "@/components/recommended-events";
import { WebsiteJsonLd } from "@/components/json-ld";
import { categoryMeta, getFeaturedEvents } from "@/lib/data";
import { generateDigest } from "@/lib/digest";

export const dynamic = "force-dynamic";

const showcaseCategories = [
  "cultura",
  "musica",
  "cibo",
  "sport",
  "universita",
  "famiglia",
] as const;

export default async function Home() {
  const featuredEvents = await getFeaturedEvents(6);
  const digest = await generateDigest();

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
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link
              href="/events"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100"
            >
              Scopri gli eventi
            </Link>
            <Link
              href="/calendar"
              className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Apri il calendario
            </Link>
          </div>
        </div>

        <div className="grid gap-4 rounded-[32px] bg-white/5 p-5 backdrop-blur">
          <div className="rounded-[28px] border border-white/10 bg-white/8 p-5">
            <p className="text-sm text-white/70">In arrivo oggi</p>
            <p className="mt-2 text-3xl font-semibold">{featuredEvents.length}+ idee</p>
            <p className="mt-3 text-sm leading-6 text-white/75">
              Concerti, mercati, mostre e appuntamenti universitari già pronti da vivere tra centro storico, campus e quartieri.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {featuredEvents.slice(0, 4).map((event) => (
              <div key={event.id} className="rounded-[24px] border border-white/10 bg-white/8 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-white/50">
                  {categoryMeta[event.category].label}
                </p>
                <p className="mt-2 text-base font-semibold leading-6">{event.title}</p>
                <p className="mt-2 text-sm text-white/70">{event.venue}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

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

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {showcaseCategories.map((category) => (
            <article
              key={category}
              className="rounded-[30px] border border-zinc-200 bg-white p-6 shadow-sm"
            >
              <div
                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${categoryMeta[category].badge}`}
              >
                {categoryMeta[category].label}
              </div>
              <h3 className="mt-4 text-xl font-semibold text-zinc-950">
                {categoryMeta[category].label}
              </h3>
              <p className="mt-3 text-sm leading-6 text-zinc-600">
                {categoryMeta[category].description}
              </p>
            </article>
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
        {!digest.weekend.empty && (
          <DigestSection
            title={digest.weekend.title}
            events={digest.weekend.events}
            emptyMessage=""
          />
        )}
      </section>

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
            <EventCard key={event.id} event={event} showDescription />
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
            href="/events"
            className="inline-flex rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            Esplora /events
          </Link>
        </div>
      </section>
    </div>
  );
}
