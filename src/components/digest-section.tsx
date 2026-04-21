import Link from "next/link";
import { formatEventTime, formatEventCardDate, getCategoryMeta, type EventRecord } from "@/lib/types";

type DigestSectionProps = {
  title: string;
  events: EventRecord[];
  emptyMessage: string;
};

export default function DigestSection({ title, events, emptyMessage }: DigestSectionProps) {
  if (events.length === 0) {
    return (
      <div className="rounded-[28px] border border-dashed border-zinc-300 bg-white px-6 py-8 text-center">
        <p className="text-sm text-zinc-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-zinc-950">{title}</h3>
        <Link href="/events" className="text-sm font-semibold text-rose-700">
          Vedi tutti →
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {events.slice(0, 6).map((event) => {
          const category = getCategoryMeta(event.category);
          return (
            <Link
              key={event.id}
              href={`/events/${event.id}`}
              className="group rounded-[24px] border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className={`h-3 w-3 rounded-full bg-gradient-to-br ${category.gradient}`} />
                <span className="text-xs font-semibold text-zinc-500">{formatEventTime(event.startDate)}</span>
                <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${category.badge}`}>
                  {category.label}
                </span>
              </div>
              <h4 className="mt-3 font-semibold text-zinc-950 transition group-hover:text-rose-700">
                {event.title}
              </h4>
              <p className="mt-1 text-sm text-zinc-600">{event.venue}</p>
              <p className="mt-1 text-xs text-zinc-500">{formatEventCardDate(event.startDate)}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
