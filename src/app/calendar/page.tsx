import Link from "next/link";

import { formatEventTime, getAllEvents } from "@/lib/data";

type CalendarPageProps = {
  searchParams: Promise<{ month?: string | string[] }>;
};

export const dynamic = "force-dynamic";

const weekdayLabels = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

function startOfWeek(date: Date) {
  const normalized = new Date(date);
  const day = normalized.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  normalized.setDate(normalized.getDate() + diff);
  normalized.setHours(0, 0, 0, 0);
  return normalized;
}

function monthLabel(date: Date) {
  return new Intl.DateTimeFormat("it-IT", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function dayLabel(date: Date) {
  return new Intl.DateTimeFormat("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatMonthParam(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function parseMonthParam(monthParam?: string | string[]) {
  const today = new Date();
  const raw = Array.isArray(monthParam) ? monthParam[0] : monthParam;
  if (!raw) {
    return new Date(today.getFullYear(), today.getMonth(), 1);
  }

  const match = /^(\d{4})-(\d{2})$/.exec(raw);
  if (!match) {
    return new Date(today.getFullYear(), today.getMonth(), 1);
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  if (Number.isNaN(year) || Number.isNaN(monthIndex) || monthIndex < 0 || monthIndex > 11) {
    return new Date(today.getFullYear(), today.getMonth(), 1);
  }

  return new Date(year, monthIndex, 1);
}

function formatISODate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default async function CalendarPage({ searchParams }: CalendarPageProps) {
  const [events, query] = await Promise.all([getAllEvents(), searchParams]);
  const today = new Date();
  const monthStart = parseMonthParam(query.month);
  const monthEnd = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0);
  const prevMonth = new Date(monthStart.getFullYear(), monthStart.getMonth() - 1, 1);
  const nextMonth = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 1);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = startOfWeek(
    new Date(monthEnd.getFullYear(), monthEnd.getMonth(), monthEnd.getDate() + 6),
  );

  const calendarDays: Date[] = [];
  const cursor = new Date(calendarStart);
  while (cursor <= calendarEnd) {
    calendarDays.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  const weeks = [] as Date[][];
  for (let index = 0; index < calendarDays.length; index += 7) {
    weeks.push(calendarDays.slice(index, index + 7));
  }

  const monthEvents = events.filter((event) => {
    const eventDate = new Date(event.startDate);
    return (
      eventDate.getFullYear() === monthStart.getFullYear() &&
      eventDate.getMonth() === monthStart.getMonth()
    );
  });

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-6 py-10 lg:px-8 lg:py-14">
      <section className="rounded-[36px] bg-white px-8 py-10 shadow-sm ring-1 ring-zinc-200 lg:px-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
              Calendario mensile
            </p>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={{ pathname: "/calendar", query: { month: formatMonthParam(prevMonth) } }}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 text-lg font-semibold text-zinc-700 transition hover:bg-zinc-50"
                  aria-label={`Vai a ${monthLabel(prevMonth)}`}
                >
                  ←
                </Link>
                <h1 className="text-4xl font-semibold tracking-tight text-zinc-950">
                  {monthLabel(monthStart)}
                </h1>
                <Link
                  href={{ pathname: "/calendar", query: { month: formatMonthParam(nextMonth) } }}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 text-lg font-semibold text-zinc-700 transition hover:bg-zinc-50"
                  aria-label={`Vai a ${monthLabel(nextMonth)}`}
                >
                  →
                </Link>
              </div>
              <p className="max-w-3xl text-base leading-7 text-zinc-600">
                Una vista unica per pianificare mostre, festival, mercati e serate da vivere a Forlì giorno per giorno.
              </p>
            </div>
          </div>
          <Link
            href="/events"
            className="rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            Vai agli eventi
          </Link>
        </div>
      </section>

      <section className="grid gap-8 xl:grid-cols-[1.3fr_0.7fr]">
        {/* Desktop calendar grid — hidden on small screens */}
        <div className="hidden overflow-hidden rounded-[32px] border border-zinc-200 bg-white shadow-sm lg:block">
          <div role="grid" aria-label={`Calendario eventi ${monthLabel(monthStart)}`}>
            <div role="row" className="grid grid-cols-7 border-b border-zinc-200 bg-zinc-50">
              {weekdayLabels.map((label) => (
                <div
                  key={label}
                  role="columnheader"
                  className="px-3 py-4 text-center text-sm font-semibold text-zinc-500"
                >
                  {label}
                </div>
              ))}
            </div>

            {weeks.map((week, weekIndex) => (
              <div key={week[0]?.toISOString() || weekIndex} role="row" className="grid grid-cols-7">
                {week.map((day) => {
                  const dayEvents = monthEvents.filter((event) => {
                    const eventDate = new Date(event.startDate);
                    return (
                      eventDate.getFullYear() === day.getFullYear() &&
                      eventDate.getMonth() === day.getMonth() &&
                      eventDate.getDate() === day.getDate()
                    );
                  });
                  const inCurrentMonth = day.getMonth() === monthStart.getMonth();
                  const isToday =
                    day.getDate() === today.getDate() &&
                    day.getMonth() === today.getMonth() &&
                    day.getFullYear() === today.getFullYear();

                  return (
                    <div
                      key={day.toISOString()}
                      role="gridcell"
                      aria-label={dayLabel(day)}
                      aria-current={isToday ? "date" : undefined}
                      className={`min-h-40 border-b border-r border-zinc-200 p-3 align-top ${
                        inCurrentMonth ? "bg-white" : "bg-zinc-50/70 text-zinc-400"
                      }`}
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                            isToday ? "bg-zinc-950 text-white" : "text-zinc-700"
                          }`}
                        >
                          {day.getDate()}
                        </span>
                        {dayEvents.length > 0 ? (
                          <span className="text-xs font-semibold text-rose-700">
                            {dayEvents.length}
                          </span>
                        ) : null}
                      </div>

                      <div className="space-y-2">
                        {dayEvents.slice(0, 3).map((event) => (
                          <Link
                            key={event.id}
                            href={`/events/${event.id}`}
                            className="block rounded-2xl bg-[#fff5f5] px-3 py-2 text-xs leading-5 text-zinc-700 transition hover:bg-[#ffe8e8]"
                          >
                            <span className="font-semibold text-zinc-950">{formatEventTime(event.startDate)}</span>{" "}
                            {event.title}
                          </Link>
                        ))}
                        {dayEvents.length > 3 ? (
                          <Link
                            href={`/events?day=${formatISODate(day)}`}
                            className="block text-xs font-semibold text-zinc-500 transition hover:text-rose-700"
                          >
                            +{dayEvents.length - 3} altri eventi →
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Mobile-only agenda list — hidden on lg and above */}
        <div className="lg:hidden">
          {monthEvents.length > 0 ? (
            <div className="overflow-hidden rounded-[32px] border border-zinc-200 bg-white shadow-sm">
              <div className="border-b border-zinc-200 bg-zinc-50 px-5 py-4">
                <p className="text-sm font-semibold text-zinc-500">
                  {monthEvents.length} {monthEvents.length === 1 ? "evento" : "eventi"} in agenda
                </p>
              </div>
              <div className="divide-y divide-zinc-100">
                {Array.from(
                  monthEvents.reduce((map, event) => {
                    const key = new Date(event.startDate).toLocaleDateString("it-IT", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    });
                    const existing = map.get(key) ?? [];
                    map.set(key, [...existing, event]);
                    return map;
                  }, new Map<string, typeof monthEvents>()),
                ).map(([dateLabel, dayEvents]) => (
                  <div key={dateLabel}>
                    <div className="bg-zinc-50 px-5 py-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
                        {dateLabel}
                      </p>
                    </div>
                    <div className="divide-y divide-zinc-50">
                      {dayEvents.map((event) => (
                        <Link
                          key={event.id}
                          href={`/events/${event.id}`}
                          className="flex items-start gap-4 px-5 py-4 transition hover:bg-zinc-50"
                        >
                          <div className="min-w-[3rem] text-right">
                            <p className="text-sm font-semibold text-rose-700">
                              {formatEventTime(event.startDate)}
                            </p>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-zinc-950 leading-5">{event.title}</p>
                            <p className="mt-1 text-xs text-zinc-500">{event.venue}</p>
                          </div>
                          <svg
                            className="mt-0.5 h-4 w-4 flex-shrink-0 text-zinc-300"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                            aria-hidden="true"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-[32px] border border-dashed border-zinc-300 bg-white px-6 py-10 text-center shadow-sm">
              <p className="text-sm leading-6 text-zinc-600">
                Nessun evento pubblicato per questo mese.
                <br />
                Usa le frecce per esplorare i prossimi appuntamenti.
              </p>
            </div>
          )}
        </div>

        <aside className="hidden space-y-6 lg:block">
          <div className="rounded-[32px] border border-zinc-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-700">
              Appuntamenti del mese
            </p>
            <h2 className="mt-3 text-2xl font-semibold text-zinc-950">
              I giorni più pieni da vivere
            </h2>
            <div className="mt-5 space-y-4">
              {monthEvents.length > 0 ? (
                monthEvents.slice(0, 6).map((event) => (
                  <Link
                    key={event.id}
                    href={`/events/${event.id}`}
                    className="block rounded-[24px] border border-zinc-200 px-4 py-4 transition hover:border-zinc-300 hover:bg-zinc-50"
                  >
                    <p className="text-sm font-semibold text-zinc-950">{event.title}</p>
                    <p className="mt-1 text-sm text-zinc-600">{event.venue}</p>
                    <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
                      {new Date(event.startDate).toLocaleDateString("it-IT", {
                        day: "2-digit",
                        month: "long",
                      })}
                    </p>
                  </Link>
                ))
              ) : (
                <div className="rounded-[24px] border border-dashed border-zinc-300 bg-zinc-50 px-4 py-6 text-sm leading-6 text-zinc-600">
                  Nessun evento pubblicato per questo mese. Usa le frecce per esplorare i prossimi appuntamenti.
                </div>
              )}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
