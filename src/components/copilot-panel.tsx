"use client";

import { useState } from "react";

type CopilotInsight = {
  forecast: {
    expectedAttendance: number;
    expectedRange: [number, number];
    confidence: string;
    reasoning: string;
  };
  pricing: {
    suggestedPrice: number | null;
    benchmark: number | null;
    reasoning: string;
  };
  conflicts: Array<{ id: string; title: string; venue: string; category: string; risk: "basso" | "medio" | "alto" }>;
  schedule: Array<{ date: string; score: number; note: string }>;
  copy: Record<string, string>;
};

export default function CopilotPanel({ eventId }: { eventId: string }) {
  const [insight, setInsight] = useState<CopilotInsight | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRun() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/ai/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId }),
      });
      const payload = (await response.json()) as { insight?: CopilotInsight; error?: string };
      if (!response.ok || !payload.insight) throw new Error(payload.error || "Analisi non disponibile.");
      setInsight(payload.insight);
    } catch (runError) {
      setError(runError instanceof Error ? runError.message : "Analisi non disponibile.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-700">Organizer Co-Pilot</p>
          <h2 className="mt-2 text-2xl font-semibold text-zinc-950">Strategia AI per questo evento</h2>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 disabled:bg-zinc-400"
        >
          {loading ? "Analisi in corso..." : insight ? "Rigenera insight" : "Genera insight"}
        </button>
      </div>

      {error && <p className="mt-4 text-sm font-medium text-red-600">{error}</p>}

      {insight && (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl bg-zinc-50 p-5">
            <p className="text-sm font-semibold text-zinc-500">Previsione attendance</p>
            <p className="mt-2 text-3xl font-bold text-zinc-950">{insight.forecast.expectedAttendance}</p>
            <p className="mt-1 text-sm text-zinc-600">Range {insight.forecast.expectedRange[0]}–{insight.forecast.expectedRange[1]} · {insight.forecast.confidence}</p>
            <p className="mt-3 text-sm leading-6 text-zinc-600">{insight.forecast.reasoning}</p>
          </div>
          <div className="rounded-3xl bg-zinc-50 p-5">
            <p className="text-sm font-semibold text-zinc-500">Pricing</p>
            <p className="mt-2 text-3xl font-bold text-zinc-950">{insight.pricing.suggestedPrice === null ? "Gratis" : `€${insight.pricing.suggestedPrice.toFixed(2)}`}</p>
            <p className="mt-1 text-sm text-zinc-600">Benchmark storico {insight.pricing.benchmark === null ? "n/d" : `€${insight.pricing.benchmark.toFixed(2)}`}</p>
            <p className="mt-3 text-sm leading-6 text-zinc-600">{insight.pricing.reasoning}</p>
          </div>
          <div className="rounded-3xl bg-zinc-50 p-5">
            <p className="text-sm font-semibold text-zinc-500">Radar conflitti</p>
            <div className="mt-3 space-y-2 text-sm text-zinc-600">
              {insight.conflicts.length === 0 ? (
                <p>Nessun conflitto rilevante nelle stesse 24 ore.</p>
              ) : (
                insight.conflicts.map((conflict) => (
                  <div key={conflict.id} className="rounded-2xl border border-zinc-200 bg-white px-4 py-3">
                    <p className="font-semibold text-zinc-950">{conflict.title}</p>
                    <p>{conflict.venue} · {conflict.category} · rischio {conflict.risk}</p>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="rounded-3xl bg-zinc-50 p-5">
            <p className="text-sm font-semibold text-zinc-500">Finestre consigliate</p>
            <div className="mt-3 space-y-2 text-sm text-zinc-600">
              {insight.schedule.map((option) => (
                <div key={option.date} className="rounded-2xl border border-zinc-200 bg-white px-4 py-3">
                  <p className="font-semibold text-zinc-950">{new Date(option.date).toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" })}</p>
                  <p>Score {option.score}/100 · {option.note}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl bg-zinc-50 p-5 lg:col-span-2">
            <p className="text-sm font-semibold text-zinc-500">Copy multicanale</p>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {Object.entries(insight.copy).map(([channel, copy]) => (
                <div key={channel} className="rounded-2xl border border-zinc-200 bg-white px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-700">{channel}</p>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
