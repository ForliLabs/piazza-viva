"use client";

import { useEffect, useState, useCallback } from "react";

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

  const fetchAttendees = useCallback(async () => {
    try {
      const res = await fetch(`/api/events/${eventId}/attendees`);
      if (!res.ok) return;
      const data = await res.json();
      setAttendees(data.attendees || []);
      setTotalGoing(data.totalGoing || 0);
      setTotalWithGroups(data.totalWithGroups || 0);
    } catch {
      // Fail silently
    }
  }, [eventId]);

  useEffect(() => {
    fetchAttendees();
  }, [fetchAttendees]);

  if (totalGoing === 0) return null;

  return (
    <div className="rounded-[28px] border border-zinc-200 bg-white p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-zinc-950">Chi partecipa</h3>
        <span className="rounded-full bg-rose-50 px-3 py-1 text-sm font-bold text-rose-700">
          {totalWithGroups} {totalWithGroups === 1 ? "persona" : "persone"}
        </span>
      </div>

      {attendees.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {attendees.map((a) => (
            <div
              key={a.id}
              className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-200 text-[10px] font-bold text-zinc-600">
                {a.name.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium text-zinc-700">{a.name}</span>
              {a.groupSize > 1 && (
                <span className="text-xs text-zinc-400">+{a.groupSize - 1}</span>
              )}
            </div>
          ))}
        </div>
      )}

      {attendees.length < totalGoing && (
        <p className="mt-3 text-xs text-zinc-400">
          e altri {totalGoing - attendees.length} partecipanti
        </p>
      )}
    </div>
  );
}
