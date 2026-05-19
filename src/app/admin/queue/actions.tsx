"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast";
import { EVENT_REJECTION_CATEGORIES, type EventRejectionCategory } from "@/lib/moderation";

export default function QueueActions({ eventId }: { eventId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectionCategory, setRejectionCategory] = useState<EventRejectionCategory>("missing_details");
  const [rejectionReason, setRejectionReason] = useState("");

  async function handleAction(
    action: "approve" | "reject",
    extra?: { rejectionCategory?: EventRejectionCategory; rejectionReason?: string },
  ) {
    if (loading) return;

    setLoading(true);
    try {
      const response = await fetch("/api/admin/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, eventId, ...extra }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Operazione non riuscita.");
      }
      if (action === "reject") {
        setShowRejectForm(false);
        setRejectionReason("");
      }
      toast.success(action === "approve" ? "Evento approvato." : "Evento rifiutato con motivazione.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossibile aggiornare la moderazione.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRejectSubmit() {
    const trimmedReason = rejectionReason.trim();
    if (rejectionCategory === "other" && !trimmedReason) {
      toast.error("Aggiungi una nota per spiegare il rifiuto.");
      return;
    }

    await handleAction("reject", {
      rejectionCategory,
      rejectionReason: trimmedReason,
    });
  }

  return (
    <div className="flex max-w-sm flex-col items-end gap-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => handleAction("approve")}
          disabled={loading}
          className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
        >
          ✓ Approva
        </button>
        <button
          type="button"
          onClick={() => setShowRejectForm((current) => !current)}
          disabled={loading}
          className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
        >
          ✕ Rifiuta
        </button>
      </div>

      {showRejectForm ? (
        <div className="w-full rounded-2xl border border-red-200 bg-red-50/70 p-4 text-left shadow-sm">
          <p className="text-sm font-semibold text-red-900">Motivo del rifiuto</p>
          <p className="mt-1 text-xs text-red-800">
            La motivazione sarà visibile all&apos;organizzatore nella dashboard.
          </p>
          <label className="mt-3 block text-xs font-medium uppercase tracking-[0.2em] text-red-900">
            Categoria
            <select
              value={rejectionCategory}
              onChange={(event) => setRejectionCategory(event.target.value as EventRejectionCategory)}
              className="mt-2 w-full rounded-2xl border border-red-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-red-400"
            >
              {EVENT_REJECTION_CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-3 block text-xs font-medium uppercase tracking-[0.2em] text-red-900">
            Nota per l&apos;organizzatore
            <textarea
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              rows={4}
              placeholder="Spiega cosa correggere prima di una nuova pubblicazione."
              className="mt-2 w-full rounded-[24px] border border-red-200 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-red-400"
            />
          </label>

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowRejectForm(false);
                setRejectionReason("");
              }}
              className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-800 transition hover:bg-white"
            >
              Annulla
            </button>
            <button
              type="button"
              onClick={handleRejectSubmit}
              disabled={loading}
              className="rounded-full bg-red-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-800 disabled:opacity-50"
            >
              Conferma rifiuto
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
