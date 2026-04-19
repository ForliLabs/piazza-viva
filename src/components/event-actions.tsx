"use client";

import { useCallback, useEffect, useState } from "react";

type AttendanceCounts = { going: number; interested: number };
type UserAttendance = { type: "going" | "interested" } | null;

export default function EventActions({ eventId }: { eventId?: string }) {
  const [counts, setCounts] = useState<AttendanceCounts>({ going: 0, interested: 0 });
  const [userState, setUserState] = useState<UserAttendance>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!eventId) return;
    fetch(`/api/attendance?eventId=${eventId}`)
      .then((res) => res.json())
      .then((data: { counts: AttendanceCounts; userAttendance: UserAttendance }) => {
        setCounts(data.counts);
        setUserState(data.userAttendance);
      })
      .catch(() => {});
  }, [eventId]);

  const toggle = useCallback(async (type: "going" | "interested") => {
    if (!eventId || loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, type }),
      });
      if (res.status === 401) {
        window.location.href = "/auth/login";
        return;
      }
      const data = (await res.json()) as { attendance: UserAttendance; counts: AttendanceCounts };
      setCounts(data.counts);
      setUserState(data.attendance);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [eventId, loading]);

  const going = userState?.type === "going";
  const interested = userState?.type === "interested";

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <button
        type="button"
        onClick={() => toggle("going")}
        disabled={loading}
        className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
          going
            ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200"
            : "bg-zinc-950 text-white hover:bg-zinc-800"
        }`}
      >
        {going ? "✓ Ci sarò" : "Partecipo"}
        {counts.going > 0 && <span className="ml-2 opacity-70">({counts.going})</span>}
      </button>
      <button
        type="button"
        onClick={() => toggle("interested")}
        disabled={loading}
        className={`rounded-full border px-5 py-3 text-sm font-semibold transition ${
          interested
            ? "border-rose-300 bg-rose-50 text-rose-700"
            : "border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400"
        }`}
      >
        {interested ? "♥ Ti interessa" : "Mi interessa"}
        {counts.interested > 0 && <span className="ml-2 opacity-70">({counts.interested})</span>}
      </button>
    </div>
  );
}
