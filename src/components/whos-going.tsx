"use client";

import { useCallback, useEffect, useState } from "react";
import { NoAttendeesState } from "@/components/empty-states";

type Attendee = {
  id: string;
  name: string;
  groupSize: number;
};

type WhosGoingProps = {
  eventId: string;
};

export default function WhosGoing({ eventId }: WhosGoingProps) {
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [totalGoing, setTotalGoing] = useState(0);
  const [totalWithGroups, setTotalWithGroups] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAttendees = useCallback(async () => {
    try {
      const response = await fetch(`/api/events/${eventId}/attendees`);
      if (!response.ok) {
        throw new Error("Non siamo riusciti a caricare i partecipanti.");
      }
      const data = (await response.json()) as {
        attendees?: Attendee[];
        totalGoing?: number;
        totalWithGroups?: number;
      };
      setAttendees(data.attendees || []);
      setTotalGoing(data.totalGoing || 0);
      setTotalWithGroups(data.totalWithGroups || 0);
      setError(null);
    } catch (fetchError) {
      setError(
        fetchError instanceof Error
          ? fetchError.message
          : "Non siamo riusciti a caricare i partecipanti.",
      );
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void fetchAttendees();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [fetchAttendees]);

  if (loading) {
    return <div className="h-36 animate-pulse rounded-[28px] bg-zinc-100" />;
  }

  if (error) {
    return (
      <div className="rounded-[28px] border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <p>{error}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void fetchAttendees();
          }}
          className="mt-3 font-semibold underline"
        >
          Riprova
        </button>
      </div>
    );
  }

  if (totalGoing === 0) {
    return <NoAttendeesState />;
  }

  return (
    <div className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-zinc-950">Chi partecipa</h3>
          <p className="mt-1 text-sm text-zinc-600">
            Le persone che hanno scelto di rendere visibile la propria presenza.
          </p>
        </div>
        <span className="rounded-full bg-rose-50 px-3 py-1 text-sm font-bold text-rose-700">
          {totalWithGroups} {totalWithGroups === 1 ? "persona" : "persone"}
        </span>
      </div>

      {attendees.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {attendees.map((attendee) => (
            <div
              key={attendee.id}
              className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-200 text-[10px] font-bold text-zinc-600">
                {attendee.name.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium text-zinc-700">{attendee.name}</span>
              {attendee.groupSize > 1 ? (
                <span className="text-xs text-zinc-400">+{attendee.groupSize - 1}</span>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {attendees.length < totalGoing ? (
        <p className="mt-3 text-xs text-zinc-400">
          e altri {totalGoing - attendees.length} partecipanti che preferiscono restare anonimi
        </p>
      ) : null}
    </div>
  );
}
