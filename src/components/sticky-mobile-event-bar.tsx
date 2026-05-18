"use client";

/**
 * StickyMobileEventBar
 *
 * A mobile-only fixed action bar that appears once the main EventActions
 * component scrolls out of view on the event detail page.
 *
 * It tracks a sentinel element ("event-actions-sentinel") via IntersectionObserver
 * and maintains its own minimal attendance state so it remains independent of
 * the inline EventActions component.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast";

type AttendanceType = "going" | "interested";
type AttendanceState = { type: AttendanceType } | null;

export default function StickyMobileEventBar({ eventId, isPastEvent = false }: { eventId: string; isPastEvent?: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [visible, setVisible] = useState(false);
  const [attendance, setAttendance] = useState<AttendanceState>(null);
  const [saving, setSaving] = useState<AttendanceType | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Watch the sentinel so we know when the inline actions have scrolled off screen
  useEffect(() => {
    const sentinel = document.getElementById("event-actions-sentinel");
    if (!sentinel) return;

    observerRef.current = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0 },
    );
    observerRef.current.observe(sentinel);

    return () => observerRef.current?.disconnect();
  }, []);

  // Fetch initial attendance state (fire-and-forget; non-blocking)
  useEffect(() => {
    fetch(`/api/attendance?eventId=${eventId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { userAttendance?: AttendanceState } | null) => {
        if (data?.userAttendance) setAttendance(data.userAttendance);
      })
      .catch(() => {/* silently ignore – bar is progressive enhancement */});
  }, [eventId]);

  const save = useCallback(
    async (type: AttendanceType) => {
      if (saving) return;
      setSaving(type);
      try {
        const res = await fetch("/api/attendance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ eventId, type, visible: false, groupSize: 1 }),
        });

        if (res.status === 401) {
          toast.info("Accedi per salvare la partecipazione.");
          router.push("/auth/login");
          return;
        }

        const data = (await res.json()) as { attendance: AttendanceState; error?: string };
        if (!res.ok) throw new Error(data.error ?? "Errore sconosciuto.");

        setAttendance(data.attendance);
        toast[data.attendance ? "success" : "info"](
          data.attendance
            ? type === "going"
              ? "Partecipazione aggiornata."
              : "Evento salvato."
            : "Preferenza rimossa.",
        );
        // Sync server components (e.g. WhosGoing) without full navigation
        router.refresh();
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Non siamo riusciti a salvare la tua preferenza.",
        );
      } finally {
        setSaving(null);
      }
    },
    [eventId, router, saving, toast],
  );

  const going = attendance?.type === "going";
  const interested = attendance?.type === "interested";

  if (!visible) return null;

  if (isPastEvent) {
    return (
      <div
        className="fixed left-0 right-0 z-[45] border-t border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur-sm md:hidden"
        style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 3.5rem)" }}
        role="region"
        aria-label="Stato evento"
      >
        <div className="mx-auto flex max-w-lg items-center justify-center gap-2 text-sm font-semibold text-zinc-500">
          <span aria-hidden="true">🔒</span>
          Evento concluso
        </div>
      </div>
    );
  }

  return (
    /*
     * Mobile-only: hidden on md breakpoint and above.
     * Positioned above the bottom nav (~3.5 rem tall) with an additional
     * env(safe-area-inset-bottom) buffer so it never overlaps the nav bar
     * or the home indicator on iOS.
     */
    <div
      className="fixed left-0 right-0 z-[45] border-t border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur-sm md:hidden"
      style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 3.5rem)" }}
      role="region"
      aria-label="Azioni veloci evento"
    >
      <div className="mx-auto flex max-w-lg items-center gap-3">
        <button
          type="button"
          onClick={() => void save("going")}
          disabled={!!saving}
          aria-pressed={going}
          className={`flex-1 rounded-full px-5 py-3 text-sm font-semibold transition ${
            going
              ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200"
              : "bg-zinc-950 text-white hover:bg-zinc-800"
          }`}
        >
          {saving === "going" ? "Salvataggio in corso…" : going ? "✓ Ci sarò" : "Partecipo"}
        </button>

        <button
          type="button"
          onClick={() => void save("interested")}
          disabled={!!saving}
          aria-pressed={interested}
          className={`rounded-full border px-5 py-3 text-sm font-semibold transition ${
            interested
              ? "border-rose-300 bg-rose-50 text-rose-700"
              : "border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400"
          }`}
        >
          {saving === "interested" ? "Salvataggio…" : interested ? "♥ Salvato" : "Mi interessa"}
        </button>
      </div>
    </div>
  );
}
