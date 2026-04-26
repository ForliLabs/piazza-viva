"use client";

import { useState, useEffect, useCallback } from "react";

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

export default function CitySelector() {
  const [cities, setCities] = useState<City[]>(DEFAULT_CITIES);
  const [selectedCity, setSelectedCity] = useState<string>("forli");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Read city from cookie
    const match = document.cookie.match(/pv_city=(\w+)/);
    if (match) setSelectedCity(match[1]);

    // Fetch cities with event counts
    fetch("/api/cities")
      .then((r) => r.json())
      .then((data) => {
        if (data.stats) {
          setCities(data.stats.map((s: City & { eventCount: number }) => ({
            slug: s.slug,
            name: s.name,
            eventCount: s.eventCount,
          })));
        }
      })
      .catch(() => {});
  }, []);

  const handleSelect = useCallback((slug: string) => {
    setSelectedCity(slug);
    setOpen(false);
    // Store in cookie
    document.cookie = `pv_city=${slug};path=/;max-age=${60 * 60 * 24 * 365}`;
    // Reload to apply city filter
    window.location.reload();
  }, []);

  const current = cities.find((c) => c.slug === selectedCity) || cities[0];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
      >
        📍 {current.name}
        <svg className="h-3 w-3 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-52 rounded-xl border border-zinc-200 bg-white py-1 shadow-lg">
          {cities.map((city) => (
            <button
              key={city.slug}
              onClick={() => handleSelect(city.slug)}
              className={`flex w-full items-center justify-between px-4 py-2.5 text-sm hover:bg-zinc-50 ${
                city.slug === selectedCity ? "font-semibold text-rose-700" : "text-zinc-700"
              }`}
            >
              <span>{city.name}</span>
              {city.eventCount !== undefined && (
                <span className="text-xs text-zinc-400">{city.eventCount} eventi</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
