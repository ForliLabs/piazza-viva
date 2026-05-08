"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type City = {
  slug: string;
  name: string;
  eventCount?: number;
};

const DEFAULT_CITIES: City[] = [
  { slug: "forli", name: "Forlì" },
  { slug: "cesena", name: "Cesena" },
  { slug: "ravenna", name: "Ravenna" },
  { slug: "rimini", name: "Rimini" },
];

function readSelectedCity() {
  if (typeof document === "undefined") {
    return "forli";
  }

  return document.cookie.match(/pv_city=(\w+)/)?.[1] || "forli";
}

export default function CitySelector() {
  const [cities, setCities] = useState<City[]>(DEFAULT_CITIES);
  const [selectedCity, setSelectedCity] = useState<string>(readSelectedCity);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    async function loadCities() {
      try {
        const response = await fetch("/api/cities");
        if (!response.ok) {
          return;
        }
        const data = (await response.json()) as {
          stats?: Array<{ slug: string; name: string; eventCount: number }>;
        };
        if (active && data.stats) {
          setCities(
            data.stats.map((city) => ({
              slug: city.slug,
              name: city.name,
              eventCount: city.eventCount,
            })),
          );
        }
      } catch {
        // Keep default cities when the API is unavailable.
      }
    }

    void loadCities();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const handleSelect = useCallback((slug: string) => {
    setSelectedCity(slug);
    setOpen(false);
    document.cookie = `pv_city=${slug};path=/;max-age=${60 * 60 * 24 * 365}`;
    window.location.reload();
  }, []);

  const current = useMemo(
    () => cities.find((city) => city.slug === selectedCity) || cities[0],
    [cities, selectedCity],
  );

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((currentOpen) => !currentOpen)}
        className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls="city-selector-list"
      >
        📍 {current.name}
        <svg className="h-3 w-3 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open ? (
        <div
          id="city-selector-list"
          className="absolute left-0 top-full z-50 mt-1 w-56 rounded-2xl border border-zinc-200 bg-white py-1 shadow-lg"
          role="listbox"
          aria-label="Seleziona città"
        >
          {cities.map((city) => (
            <button
              type="button"
              key={city.slug}
              onClick={() => handleSelect(city.slug)}
              className={`flex w-full items-center justify-between px-4 py-2.5 text-sm transition hover:bg-zinc-50 ${
                city.slug === selectedCity ? "font-semibold text-rose-700" : "text-zinc-700"
              }`}
              role="option"
              aria-selected={city.slug === selectedCity}
            >
              <span>{city.name}</span>
              {city.eventCount !== undefined ? (
                <span className="text-xs text-zinc-400">{city.eventCount} eventi</span>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
