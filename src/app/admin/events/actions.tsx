"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast";

type Props = {
  eventId: string;
  status: string;
};

export default function AdminEventActions({ eventId, status }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  async function handleAction(action: "publish" | "hide") {
    if (loading) return;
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
      toast.success(action === "publish" ? "Evento pubblicato." : "Evento nascosto in bozza.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossibile aggiornare l'evento.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex gap-1">
      {status !== "published" && (
        <button
          type="button"
          onClick={() => handleAction("publish")}
          disabled={loading}
          className="rounded-lg px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
        >
          Pubblica
        </button>
      )}
      {status === "published" && (
        <button
          type="button"
          onClick={() => handleAction("hide")}
          disabled={loading}
          className="rounded-lg px-2 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-50 disabled:opacity-50"
        >
          Nascondi
        </button>
      )}
    </div>
  );
}
