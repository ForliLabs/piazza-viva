"use client";

import { useEffect, useState } from "react";
import EventCard from "@/components/event-card";
import type { EventRecord } from "@/lib/types";

type RecommendedEvent = EventRecord & {
  affinityScore?: number;
  affinityReason?: string;
};

export default function RecommendedEvents() {
  const [events, setEvents] = useState<RecommendedEvent[]>([]);
  const [personalized, setPersonalized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/recommendations")
      .then((res) => res.json())
      .then((data: { events: RecommendedEvent[]; personalized: boolean }) => {
        setEvents(data.events);
        setPersonalized(data.personalized);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-48 animate-pulse rounded-full bg-zinc-200" />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-[28px] bg-zinc-100" />
          ))}
        </div>
      </div>
    );
  }

  if (events.length === 0) return null;

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
            {personalized ? "Consigliati per te" : "Popolari adesso"}
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-950">
            {personalized ? "Eventi scelti per te" : "Eventi più seguiti"}
          </h2>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {events.map((event) => (
          <div key={event.id} className="relative">
            <EventCard event={event} showDescription />
            {personalized && event.affinityReason && (
              <div className="mt-2 rounded-full bg-rose-50 px-3 py-1 text-center text-xs font-medium text-rose-700">
                {event.affinityReason}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
