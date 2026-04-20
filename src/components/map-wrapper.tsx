"use client";

import type { EventRecord } from "@/lib/types";
import EventMap from "@/components/event-map";

export default function MapWrapper({ events }: { events: EventRecord[] }) {
  return <EventMap events={events} />;
}
