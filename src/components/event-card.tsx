import Image from "next/image";
import Link from "next/link";

import { getCategoryFallbackImage } from "@/lib/category-images";
import {
  formatEventCardDate,
  formatPrice,
  getCategoryMeta,
  type EventRecord,
} from "@/lib/types";

type EventCardProps = {
  event: EventRecord;
  showDescription?: boolean;
};

export default function EventCard({
  event,
  showDescription = false,
}: EventCardProps) {
  const category = getCategoryMeta(event.category);
  const displayImage = event.imageUrl || getCategoryFallbackImage(event.category, event.id);

  return (
    <Link
      href={`/events/${event.id}`}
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
        <span className="relative z-10 w-fit rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] backdrop-blur-sm">
          PiazzaViva
        </span>
        <div className="relative z-10">
          <p className="text-xs text-white/60">{event.venue}</p>
          <p className="mt-0.5 max-w-xs text-sm leading-tight text-white/80">
            {event.image}
          </p>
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
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-zinc-950 transition group-hover:text-rose-700">
            {event.title}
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

        <div className="mt-auto pt-2 text-sm font-semibold text-rose-700">
          Scopri l&apos;evento →
        </div>
      </div>
    </Link>
  );
}
