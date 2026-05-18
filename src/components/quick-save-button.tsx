"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast";

type QuickSaveButtonProps = {
  eventId: string;
  eventTitle: string;
  /**
   * Server-provided initial saved state.  When supplied (even `false`) the
   * component skips the client-side hydration fetch, preventing a flash of
   * wrong state for both authenticated and unauthenticated users.
   */
  initialSaved?: boolean;
};

type AttendancePayload = {
  attendance: { type: "going" | "interested" } | null;
  error?: string;
};

type AttendanceGETPayload = {
  userAttendance: { type: string } | null;
};

export default function QuickSaveButton({ eventId, eventTitle, initialSaved }: QuickSaveButtonProps) {
  const router = useRouter();
  const toast = useToast();
  // `null` = unknown (hydrating); `true/false` = known state.
  const [saved, setSaved] = useState<boolean | null>(initialSaved ?? null);
  const [saving, setSaving] = useState(false);

  // When `initialSaved` is not passed by the server, fetch the real state
  // once from the attendance API so the icon is never wrong.
  // NOTE: `useState(initialSaved ?? null)` already sets the correct initial
  // state from the server prop — we only need the effect for the lazy-fetch
  // fallback when no prop is provided.
  useEffect(() => {
    if (initialSaved !== undefined) {
      // Server already told us the correct state via useState initialisation.
      return;
    }
    let cancelled = false;
    fetch(`/api/attendance?eventId=${encodeURIComponent(eventId)}`)
      .then((r) => (r.ok ? (r.json() as Promise<AttendanceGETPayload>) : null))
      .then((data) => {
        if (!cancelled) setSaved(data?.userAttendance != null);
      })
      .catch(() => {
        if (!cancelled) setSaved(false);
      });
    return () => {
      cancelled = true;
    };
  }, [eventId, initialSaved]);

  const handleSave = useCallback(
    async (e: React.MouseEvent) => {
      // Prevent the parent Link from navigating
      e.preventDefault();
      e.stopPropagation();

      if (saving) return;
      setSaving(true);

      try {
        const res = await fetch("/api/attendance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ eventId, type: "interested", visible: false, groupSize: 1 }),
        });

        if (res.status === 401) {
          toast.info("Accedi per salvare l'evento.");
          router.push("/auth/login");
          return;
        }

        const data = (await res.json()) as AttendancePayload;
        if (!res.ok) throw new Error(data.error ?? "Errore sconosciuto.");

        const isNowSaved = !!data.attendance;
        setSaved(isNowSaved);
        toast[isNowSaved ? "success" : "info"](
          isNowSaved ? `"${eventTitle}" salvato tra i tuoi interessi.` : "Interesse rimosso.",
        );
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Non siamo riusciti a salvare l'evento.",
        );
      } finally {
        setSaving(false);
      }
    },
    [eventId, eventTitle, router, saving, toast],
  );

  // Treat null (hydrating) as false for display: we'll update once fetch completes.
  const isSaved = saved === true;

  return (
    <button
      type="button"
      onClick={(e) => void handleSave(e)}
      disabled={saving || saved === null}
      aria-label={isSaved ? `Rimuovi "${eventTitle}" dagli interessi` : `Salva "${eventTitle}" tra i tuoi interessi`}
      aria-pressed={isSaved}
      className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
        isSaved
          ? "border-rose-300 bg-rose-50 text-rose-600 hover:bg-rose-100"
          : "border-zinc-200 bg-white/90 text-zinc-400 backdrop-blur-sm hover:border-rose-300 hover:text-rose-500"
      } ${saving || saved === null ? "opacity-60" : ""}`}
    >
      {saving ? (
        <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-zinc-300 border-t-rose-500" aria-hidden="true" />
      ) : (
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill={isSaved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
          />
        </svg>
      )}
    </button>
  );
}
