"use client";

import { useCallback, useEffect, useState } from "react";

type AttendanceCounts = { going: number; interested: number };
type UserAttendance = {
  type: "going" | "interested";
  visible?: boolean;
  groupSize?: number;
} | null;

export default function EventActions({ eventId }: { eventId?: string }) {
  const [counts, setCounts] = useState<AttendanceCounts>({ going: 0, interested: 0 });
  const [userState, setUserState] = useState<UserAttendance>(null);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [groupSize, setGroupSize] = useState(1);

  useEffect(() => {
    if (!eventId) return;
    fetch(`/api/attendance?eventId=${eventId}`)
      .then((res) => res.json())
      .then((data: { counts: AttendanceCounts; userAttendance: UserAttendance }) => {
        setCounts(data.counts);
        setUserState(data.userAttendance);
        setVisible(!!data.userAttendance?.visible);
        setGroupSize(data.userAttendance?.groupSize || 1);
      })
      .catch(() => {});
  }, [eventId]);

  const toggle = useCallback(async (type: "going" | "interested", overrides?: { visible?: boolean; groupSize?: number }) => {
    if (!eventId || loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          type,
          visible: overrides?.visible ?? visible,
          groupSize: overrides?.groupSize ?? groupSize,
        }),
      });
      if (res.status === 401) {
        window.location.href = "/auth/login";
        return;
      }
      const data = (await res.json()) as { attendance: UserAttendance; counts: AttendanceCounts };
      setCounts(data.counts);
      setUserState(data.attendance);
      setVisible(!!data.attendance?.visible);
      setGroupSize(data.attendance?.groupSize || 1);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [eventId, groupSize, loading, visible]);

  const going = userState?.type === "going";
  const interested = userState?.type === "interested";

  return (
    <div className="space-y-4">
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
          onClick={() => toggle("interested", { visible: false, groupSize: 1 })}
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

      {going && (
        <div className="grid gap-3 rounded-[24px] border border-zinc-200 bg-white p-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <label className="flex items-center gap-3 text-sm text-zinc-700">
            <input
              type="checkbox"
              checked={visible}
              onChange={(event) => {
                const nextVisible = event.target.checked;
                setVisible(nextVisible);
                void toggle("going", { visible: nextVisible, groupSize });
              }}
            />
            Mostrami nella sezione “Chi partecipa”
          </label>
          <label className="flex items-center gap-3 text-sm text-zinc-700">
            <span>Gruppo</span>
            <select
              value={groupSize}
              onChange={(event) => {
                const nextGroupSize = Number(event.target.value);
                setGroupSize(nextGroupSize);
                void toggle("going", { visible, groupSize: nextGroupSize });
              }}
              className="rounded-full border border-zinc-300 px-3 py-2"
            >
              {[1, 2, 3, 4, 5, 6].map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </label>
        </div>
      )}
    </div>
  );
}
