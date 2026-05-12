"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast";

export default function QueueActions({ eventId }: { eventId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  async function handleAction(action: "approve" | "reject") {
    if (loading) return;
    if (action === "reject" && !window.confirm("Vuoi davvero rifiutare questo evento? Potrai ripubblicarlo più tardi dalla lista admin.")) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/admin/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, eventId }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Operazione non riuscita.");
      }
      toast.success(action === "approve" ? "Evento approvato." : "Evento rifiutato.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossibile aggiornare la moderazione.");
    } finally {
      setLoading(false);
    }
  }

  return (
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
        onClick={() => handleAction("reject")}
        disabled={loading}
        className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
      >
        ✕ Rifiuta
      </button>
    </div>
  );
}
