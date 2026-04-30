"use client";

import { useState, useEffect } from "react";

type FunnelStep = {
  action: string;
  label: string;
  count: number;
  dropOff: number;
  conversionRate: number;
};

type FunnelVisualizationProps = {
  eventId: string;
};

export default function FunnelVisualization({ eventId }: FunnelVisualizationProps) {
  const [funnel, setFunnel] = useState<FunnelStep[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/analytics/funnel?eventId=${eventId}`)
      .then((r) => r.json())
      .then((data) => setFunnel(data.funnel || []))
      .finally(() => setLoading(false));
  }, [eventId]);

  if (loading) {
    return <div className="animate-pulse h-32 rounded-2xl bg-zinc-100" />;
  }

  if (funnel.length === 0 || funnel.every((s) => s.count === 0)) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-200 p-6 text-center text-sm text-zinc-500">
        Nessun dato di conversione ancora disponibile per questo evento.
      </div>
    );
  }

  const maxCount = Math.max(...funnel.map((s) => s.count), 1);

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5">
      <h3 className="text-sm font-semibold text-zinc-950">Funnel di conversione</h3>
      <div className="mt-4 space-y-2">
        {funnel.map((step, i) => {
          const width = Math.max(8, (step.count / maxCount) * 100);

          return (
            <div key={step.action} className="flex items-center gap-3">
              <div className="w-28 text-right text-xs text-zinc-500">{step.label}</div>
              <div className="flex-1">
                <div
                  className="rounded-full bg-gradient-to-r from-rose-400 to-amber-400 py-1.5 px-2 text-xs font-bold text-white transition-all"
                  style={{ width: `${width}%` }}
                  role="progressbar"
                  aria-valuenow={step.count}
                  aria-label={`${step.label}: ${step.count}`}
                >
                  {step.count}
                </div>
              </div>
              {i > 0 && step.dropOff > 0 && (
                <span className="w-12 text-right text-xs text-red-400">-{step.dropOff}%</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
