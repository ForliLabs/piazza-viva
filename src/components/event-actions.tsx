"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/toast";

type AttendanceCounts = { going: number; interested: number };
type UserAttendance = {
  type: "going" | "interested";
  visible?: boolean;
  groupSize?: number;
} | null;

type AttendancePayload = {
  attendance: UserAttendance;
  counts: AttendanceCounts;
  error?: string;
};

function countLabel(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export default function EventActions({ eventId, isPastEvent = false }: { eventId?: string; isPastEvent?: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [counts, setCounts] = useState<AttendanceCounts>({ going: 0, interested: 0 });
  const [userState, setUserState] = useState<UserAttendance>(null);
  const [initialLoading, setInitialLoading] = useState(Boolean(eventId));
  const [savingState, setSavingState] = useState<"going" | "interested" | "prefs" | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [groupSize, setGroupSize] = useState(1);
  const [preferencesDirty, setPreferencesDirty] = useState(false);

  const syncState = useCallback((attendance: UserAttendance, nextCounts: AttendanceCounts) => {
    setCounts(nextCounts);
    setUserState(attendance);
    setVisible(!!attendance?.visible);
    setGroupSize(attendance?.groupSize || 1);
    setPreferencesDirty(false);
  }, []);

  const loadAttendance = useCallback(async () => {
    if (!eventId) {
      return;
    }

    try {
      const response = await fetch(`/api/attendance?eventId=${eventId}`);
      if (!response.ok) {
        throw new Error("Non siamo riusciti a caricare le partecipazioni.");
      }

      const data = (await response.json()) as {
        counts: AttendanceCounts;
        userAttendance: UserAttendance;
      };
      syncState(data.userAttendance, data.counts);
      setLoadError(null);
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Non siamo riusciti a caricare le partecipazioni.",
      );
    } finally {
      setInitialLoading(false);
    }
  }, [eventId, syncState]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadAttendance();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [loadAttendance]);

  const saveAttendance = useCallback(
    async (
      type: "going" | "interested",
      overrides?: { visible?: boolean; groupSize?: number },
      state: "going" | "interested" | "prefs" = type,
    ) => {
      if (!eventId || savingState) {
        return;
      }

      setSavingState(state);

      try {
        const response = await fetch("/api/attendance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventId,
            type,
            visible: overrides?.visible ?? visible,
            groupSize: overrides?.groupSize ?? groupSize,
          }),
        });

        if (response.status === 401) {
          toast.info("Accedi per salvare la partecipazione.");
          router.push("/auth/login");
          return;
        }

        const data = (await response.json()) as AttendancePayload;
        if (!response.ok) {
          throw new Error(data.error || "Non siamo riusciti a salvare la tua preferenza.");
        }

        syncState(data.attendance, data.counts);
        toast[data.attendance ? "success" : "info"](
          data.attendance
            ? type === "going"
              ? "Partecipazione aggiornata."
              : "Evento salvato tra quelli che ti interessano."
            : "Preferenza rimossa.",
        );
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Non siamo riusciti a salvare la tua preferenza.";
        toast.error(message);
      } finally {
        setSavingState(null);
      }
    },
    [eventId, groupSize, router, savingState, syncState, toast, visible],
  );

  const going = userState?.type === "going";
  const interested = userState?.type === "interested";

  if (isPastEvent) {
    return (
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-5 py-3 text-sm font-semibold text-zinc-500">
          <span aria-hidden="true">🔒</span>
          Evento concluso
        </div>
        {counts.going > 0 ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-5 py-3 text-sm text-zinc-600">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
            {counts.going} {counts.going === 1 ? "partecipante" : "partecipanti"}
          </div>
        ) : null}
      </div>
    );
  }

  if (initialLoading) {
    return (
      <div className="space-y-4">
        <div className="flex gap-3">
          <div className="h-12 w-36 animate-pulse rounded-full bg-zinc-100" />
          <div className="h-12 w-36 animate-pulse rounded-full bg-zinc-100" />
        </div>
        <div className="h-28 animate-pulse rounded-[24px] bg-zinc-100" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row" role="group" aria-label="Stato di partecipazione">
        <button
          type="button"
          onClick={() => void saveAttendance("going")}
          disabled={!!savingState}
          aria-pressed={going}
          aria-label={`${going ? "Partecipazione confermata" : "Segna che parteciperai"}${counts.going > 0 ? `. ${countLabel(counts.going, "persona partecipa", "persone partecipano")}` : ""}`}
          className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
            going
              ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200"
              : "bg-zinc-950 text-white hover:bg-zinc-800"
          }`}
        >
          {savingState === "going" ? "Salvataggio..." : going ? "✓ Ci sarò" : "Partecipo"}
          {counts.going > 0 ? <span className="ml-2 opacity-70">({counts.going})</span> : null}
        </button>
        <button
          type="button"
          onClick={() => void saveAttendance("interested", { visible: false, groupSize: 1 })}
          disabled={!!savingState}
          aria-pressed={interested}
          aria-label={`${interested ? "Evento salvato tra quelli che ti interessano" : "Segna che ti interessa"}${counts.interested > 0 ? `. ${countLabel(counts.interested, "persona interessata", "persone interessate")}` : ""}`}
          className={`rounded-full border px-5 py-3 text-sm font-semibold transition ${
            interested
              ? "border-rose-300 bg-rose-50 text-rose-700"
              : "border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400"
          }`}
        >
          {savingState === "interested"
            ? "Salvataggio..."
            : interested
              ? "♥ Ti interessa"
              : "Mi interessa"}
          {counts.interested > 0 ? <span className="ml-2 opacity-70">({counts.interested})</span> : null}
        </button>
      </div>

      {loadError ? (
        <div className="rounded-[24px] border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700" role="alert">
          <p>{loadError}</p>
          <button type="button" onClick={() => {
            setInitialLoading(true);
            void loadAttendance();
          }} className="mt-3 font-semibold underline">
            Ricarica
          </button>
        </div>
      ) : null}

      {going ? (
        <div className="grid gap-4 rounded-[24px] border border-zinc-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_auto] sm:items-start">
          <div className="space-y-3">
            <label className="flex items-start gap-3 text-sm text-zinc-700">
              <input
                type="checkbox"
                checked={visible}
                onChange={(event) => {
                  setVisible(event.target.checked);
                  setPreferencesDirty(true);
                }}
                className="mt-1"
              />
              <span>
                <span className="font-medium text-zinc-950">Mostrami nella sezione “Chi partecipa”</span>
                <span className="mt-1 block text-xs text-zinc-500">
                  Utile se vuoi far sapere agli altri che sarai presente.
                </span>
              </span>
            </label>
            <label className="flex flex-col gap-2 text-sm text-zinc-700 sm:max-w-[220px]">
              <span className="font-medium text-zinc-950">Quante persone siete?</span>
              <select
                value={groupSize}
                onChange={(event) => {
                  setGroupSize(Number(event.target.value));
                  setPreferencesDirty(true);
                }}
                className="rounded-full border border-zinc-300 px-3 py-2"
              >
                {[1, 2, 3, 4, 5, 6].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <button
              type="button"
              disabled={!preferencesDirty || !!savingState}
              onClick={() =>
                void saveAttendance(
                  "going",
                  { visible, groupSize },
                  "prefs",
                )
              }
              className="rounded-full bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:bg-zinc-300"
            >
              {savingState === "prefs" ? "Salvataggio..." : "Salva preferenze"}
            </button>
            <p className="text-xs text-zinc-500" aria-live="polite">
              {preferencesDirty
                ? "Hai modifiche non salvate."
                : "Le tue preferenze sono aggiornate."}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
