"use client";

import { useEffect, useRef, useState } from "react";

type LiveStatus = {
  going: number;
  interested: number;
  tickets: number;
  isLive: boolean;
  capacityUsed: number | null;
  capacityTotal: number | null;
  nearFull: boolean;
  status: string;
};

export default function LiveEventStatus({ eventId }: { eventId: string }) {
  const [status, setStatus] = useState<LiveStatus | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    const es = new EventSource(`/api/events/${eventId}/live`);
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as LiveStatus & { type: string };
        setStatus(data);
      } catch {
        // Ignore parse errors
      }
    };

    es.onerror = () => {
      // Reconnect handled automatically by EventSource
    };

    return () => {
      es.close();
      eventSourceRef.current = null;
    };
  }, [eventId]);

  if (!status) return null;

  return (
    <div className="space-y-3">
      {status.isLive && (
        <div className="flex items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
          </span>
          In corso
        </div>
      )}

      {status.nearFull && status.capacityTotal && status.capacityUsed !== null && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
          <p className="font-semibold text-amber-800">
            🔥 Ultimi {status.capacityTotal - status.capacityUsed} posti rimasti!
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-amber-200">
            <div
              className="h-full rounded-full bg-amber-500 transition-all duration-500"
              style={{ width: `${(status.capacityUsed / status.capacityTotal) * 100}%` }}
            />
          </div>
        </div>
      )}

      {status.status === "cancelled" && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          ❌ Evento cancellato
        </div>
      )}
    </div>
  );
}
