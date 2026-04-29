"use client";

import { useState } from "react";
import { categoryMeta, type EventCategory } from "@/lib/types";

type InterestPickerProps = {
  onComplete: (interests: EventCategory[]) => void;
  onDismiss: () => void;
};

export default function InterestPicker({ onComplete, onDismiss }: InterestPickerProps) {
  const [selected, setSelected] = useState<Set<EventCategory>>(new Set());

  function toggle(cat: EventCategory) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }

  function handleSubmit() {
    if (selected.size === 0) return;
    onComplete(Array.from(selected));
  }

  const categories = Object.entries(categoryMeta) as [EventCategory, typeof categoryMeta[EventCategory]][];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        className="w-full max-w-lg rounded-[28px] bg-white p-8 shadow-2xl"
        role="dialog"
        aria-label="Scegli i tuoi interessi"
      >
        <h2 className="text-2xl font-semibold text-zinc-950">Cosa ti interessa? 🎯</h2>
        <p className="mt-2 text-sm text-zinc-600">
          Seleziona le categorie che preferisci per ricevere suggerimenti personalizzati.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          {categories.map(([key, meta]) => (
            <button
              key={key}
              type="button"
              onClick={() => toggle(key)}
              className={`rounded-2xl border-2 px-4 py-3 text-left text-sm font-medium transition ${
                selected.has(key)
                  ? "border-rose-500 bg-rose-50 text-rose-800"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50"
              }`}
              aria-pressed={selected.has(key)}
            >
              <span className="block font-semibold">{meta.label}</span>
              <span className="mt-0.5 block text-xs opacity-70">{meta.description.slice(0, 50)}</span>
            </button>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={onDismiss}
            className="text-sm text-zinc-500 hover:text-zinc-700"
          >
            Più tardi
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={selected.size === 0}
            className="rounded-full bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-40"
          >
            Continua ({selected.size} selezionati)
          </button>
        </div>
      </div>
    </div>
  );
}
