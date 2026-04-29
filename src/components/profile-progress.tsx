"use client";

type ProfileProgressProps = {
  percentage: number;
  missing: string[];
};

export default function ProfileProgress({ percentage, missing }: ProfileProgressProps) {
  if (percentage >= 100) return null;

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-950">Completa il tuo profilo</h3>
        <span className="text-sm font-bold text-rose-700">{percentage}%</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-500"
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Profilo completato al ${percentage}%`}
        />
      </div>
      {missing.length > 0 && (
        <ul className="mt-3 space-y-1">
          {missing.map((item) => (
            <li key={item} className="flex items-center gap-2 text-xs text-zinc-500">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400" />
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
