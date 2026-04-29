"use client";

import { useState, useEffect } from "react";

type PayoutRecord = {
  id: string;
  amount: number;
  commission: number;
  netAmount: number;
  status: string;
  description: string | null;
  createdAt: string;
};

type PayoutSummary = {
  pendingAmount: number;
  pendingCount: number;
  completedAmount: number;
  completedCount: number;
  failedAmount: number;
  failedCount: number;
  totalEarned: number;
};

export default function PayoutDashboard() {
  const [payouts, setPayouts] = useState<PayoutRecord[]>([]);
  const [summary, setSummary] = useState<PayoutSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/connect/payouts")
      .then((r) => r.json())
      .then((data) => {
        setPayouts(data.payouts || []);
        setSummary(data.summary || null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-24 rounded-2xl bg-zinc-100" />
        <div className="h-48 rounded-2xl bg-zinc-100" />
      </div>
    );
  }

  const formatEUR = (n: number) => `€${n.toFixed(2)}`;

  return (
    <div className="space-y-6">
      {summary && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5">
            <p className="text-sm text-zinc-500">Totale guadagnato</p>
            <p className="mt-1 text-2xl font-bold text-zinc-950">{formatEUR(summary.totalEarned)}</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5">
            <p className="text-sm text-zinc-500">In attesa</p>
            <p className="mt-1 text-2xl font-bold text-amber-600">{formatEUR(summary.pendingAmount)}</p>
            <p className="text-xs text-zinc-400">{summary.pendingCount} transazioni</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5">
            <p className="text-sm text-zinc-500">Completati</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600">{formatEUR(summary.completedAmount)}</p>
            <p className="text-xs text-zinc-400">{summary.completedCount} transazioni</p>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-zinc-200 bg-white">
        <div className="border-b border-zinc-100 px-5 py-4">
          <h3 className="font-semibold text-zinc-950">Cronologia pagamenti</h3>
        </div>
        {payouts.length === 0 ? (
          <div className="px-5 py-8 text-center text-sm text-zinc-500">
            Nessun pagamento ancora. I pagamenti appariranno qui dopo le vendite dei biglietti.
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {payouts.map((p) => (
              <div key={p.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium text-zinc-950">
                    {p.description || "Pagamento biglietto"}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {new Date(p.createdAt).toLocaleDateString("it-IT")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-zinc-950">{formatEUR(p.netAmount)}</p>
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                      p.status === "completed"
                        ? "bg-emerald-50 text-emerald-700"
                        : p.status === "failed"
                          ? "bg-red-50 text-red-700"
                          : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {p.status === "completed" ? "Completato" : p.status === "failed" ? "Fallito" : "In attesa"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
