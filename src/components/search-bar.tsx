"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCategoryMeta, formatEventCardDate, type EventRecord } from "@/lib/types";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<EventRecord[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/events/search?q=${encodeURIComponent(q)}`);
      const data = (await res.json()) as { events: EventRecord[] };
      setResults(data.events.slice(0, 6));
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => search(query), 300);
    return () => clearTimeout(timer);
  }, [query, search]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && results[selectedIndex]) {
        router.push(`/events/${results[selectedIndex].id}`);
        setOpen(false);
      } else if (query.trim()) {
        router.push(`/events?q=${encodeURIComponent(query.trim())}`);
        setOpen(false);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="relative">
        <svg
          className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          placeholder="Cerca eventi, luoghi, artisti..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setSelectedIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          className="w-full rounded-full border border-zinc-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
        />
        {loading && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-rose-600" />
          </div>
        )}
      </div>

      {open && query.trim() && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl">
          {results.length > 0 ? (
            <div className="max-h-80 overflow-y-auto">
              {results.map((event, i) => {
                const category = getCategoryMeta(event.category);
                return (
                  <Link
                    key={event.id}
                    href={`/events/${event.id}`}
                    onClick={() => setOpen(false)}
                    className={`flex items-start gap-3 px-4 py-3 transition hover:bg-zinc-50 ${
                      i === selectedIndex ? "bg-zinc-50" : ""
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-semibold text-zinc-950">{event.title}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${category.badge}`}>
                          {category.label}
                        </span>
                        <span className="text-xs text-zinc-500">{formatEventCardDate(event.startDate)}</span>
                      </div>
                      <p className="mt-1 truncate text-xs text-zinc-500">{event.venue}</p>
                    </div>
                  </Link>
                );
              })}
              <Link
                href={`/events?q=${encodeURIComponent(query.trim())}`}
                onClick={() => setOpen(false)}
                className="block border-t border-zinc-100 px-4 py-3 text-center text-sm font-semibold text-rose-700 hover:bg-zinc-50"
              >
                Vedi tutti i risultati →
              </Link>
            </div>
          ) : (
            <div className="px-4 py-6 text-center text-sm text-zinc-500">
              {loading ? "Ricerca in corso..." : "Nessun risultato per la tua ricerca."}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
