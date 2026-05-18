"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { getCategoryMeta, formatEventCardDate, type EventRecord } from "@/lib/types";
import { tokenizeQuery, highlightMatches } from "@/lib/search";

function buildOptionId(listboxId: string, eventId: string) {
  return `${listboxId}-option-${eventId}`;
}

interface SearchBarProps {
  /** Optional callback fired immediately after any internal navigation so that
   *  parent containers (e.g. MobileSearchSheet) can close themselves even when
   *  only the search-params portion of the URL changes (same pathname). */
  onNavigate?: () => void;
}

export default function SearchBar({ onNavigate }: SearchBarProps = {}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<EventRecord[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const listboxId = useId();
  const statusId = `${listboxId}-status`;
  const inputId = `${listboxId}-input`;

  const search = useCallback(async (nextQuery: string) => {
    if (!nextQuery.trim()) {
      setResults([]);
      setLoading(false);
      setErrorMessage(null);
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/events/search?q=${encodeURIComponent(nextQuery)}`);
      if (!response.ok) {
        throw new Error("La ricerca non è disponibile al momento.");
      }
      const data = (await response.json()) as { events: EventRecord[] };
      setResults(data.events.slice(0, 6));
    } catch (error) {
      setResults([]);
      setErrorMessage(
        error instanceof Error ? error.message : "La ricerca non è disponibile al momento.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void search(query);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query, search]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeIndex = results.length === 0 ? -1 : Math.min(selectedIndex, results.length - 1);

  const statusText = useMemo(() => {
    if (!query.trim()) {
      return "Digita per cercare eventi, luoghi o artisti.";
    }

    if (loading) {
      return "Ricerca in corso.";
    }

    if (errorMessage) {
      return errorMessage;
    }

    if (results.length === 0) {
      return `Nessun risultato per ${query}.`;
    }

    return `${results.length} risultati disponibili. Usa le frecce direzionali per scorrerli.`;
  }, [errorMessage, loading, query, results.length]);

  function closeResults() {
    setOpen(false);
    setSelectedIndex(-1);
  }

  function handleNavigateToSearch() {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      return;
    }
    // Preserve existing filter params from current URL
    const currentParams = new URLSearchParams(window.location.search);
    const params = new URLSearchParams();
    params.set("q", trimmedQuery);
    const category = currentParams.get("category");
    if (category) params.set("category", category);
    const date = currentParams.get("date");
    if (date) params.set("date", date);
    router.push(`/events?${params.toString()}`);
    closeResults();
    onNavigate?.();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setSelectedIndex((current) => Math.min(current + 1, results.length - 1));
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex((current) => Math.max(current - 1, -1));
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      if (activeIndex >= 0 && results[activeIndex]) {
        router.push(`/events/${results[activeIndex].id}`);
        closeResults();
        onNavigate?.();
      } else {
        handleNavigateToSearch();
      }
      return;
    }

    if (event.key === "Escape") {
      closeResults();
      inputRef.current?.blur();
    }
  }

  const activeDescendant =
    activeIndex >= 0 && results[activeIndex]
      ? buildOptionId(listboxId, results[activeIndex].id)
      : undefined;

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <label htmlFor={inputId} className="sr-only">
        Cerca eventi, luoghi o artisti
      </label>
      <div
        className="relative"
      >
        <svg
          className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          role="combobox"
          aria-expanded={open && query.trim().length > 0}
          aria-haspopup="listbox"
          aria-controls={listboxId}
          placeholder="Cerca eventi, luoghi, artisti..."
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setSelectedIndex(-1);
          }}
          onFocus={() => {
            if (query.trim()) {
              setOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          className="w-full rounded-full border border-zinc-300 bg-white py-3 pl-10 pr-24 text-sm outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          aria-autocomplete="list"
          aria-activedescendant={activeDescendant}
          aria-describedby={statusId}
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              closeResults();
              setErrorMessage(null);
              inputRef.current?.focus();
            }}
            className="absolute right-11 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
            aria-label="Cancella ricerca"
          >
            ✕
          </button>
        ) : null}
        {loading ? (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2" aria-hidden="true">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-rose-600" />
          </div>
        ) : null}
      </div>

      <p id={statusId} className="sr-only" aria-live="polite">
        {statusText}
      </p>

      {open && query.trim() ? (
        <div
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-[28px] border border-zinc-200 bg-white shadow-xl"
        >
          {errorMessage ? (
            <div className="space-y-3 px-4 py-5 text-sm text-zinc-600">
              <p>{errorMessage}</p>
              <button
                type="button"
                onClick={() => void search(query)}
                className="font-semibold text-rose-700"
              >
                Riprova la ricerca
              </button>
            </div>
          ) : results.length > 0 ? (
            <div className="max-h-80 overflow-y-auto">
              {results.map((event, index) => {
                const category = getCategoryMeta(event.category);
                const optionId = buildOptionId(listboxId, event.id);
                const tokens = tokenizeQuery(query);

                return (
                  <Link
                    key={event.id}
                    id={optionId}
                    role="option"
                    aria-selected={activeIndex === index}
                    href={`/events/${event.id}`}
                    onClick={() => { closeResults(); onNavigate?.(); }}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`flex items-start gap-3 px-4 py-3 transition hover:bg-zinc-50 ${
                      activeIndex === index ? "bg-zinc-50" : ""
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate text-sm font-semibold text-zinc-950 [&_mark]:bg-rose-100 [&_mark]:text-rose-900 [&_mark]:rounded-sm [&_mark]:px-0.5"
                        dangerouslySetInnerHTML={{ __html: highlightMatches(event.title, tokens) }}
                      />
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${category.badge}`}>
                          {category.label}
                        </span>
                        <span className="text-xs text-zinc-500">
                          {formatEventCardDate(event.startDate)}
                        </span>
                      </div>
                      <p
                        className="mt-1 truncate text-xs text-zinc-500 [&_mark]:bg-rose-100 [&_mark]:text-rose-700 [&_mark]:rounded-sm [&_mark]:px-0.5"
                        dangerouslySetInnerHTML={{ __html: highlightMatches(event.venue, tokens) }}
                      />
                    </div>
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={handleNavigateToSearch}
                className="block w-full border-t border-zinc-100 px-4 py-3 text-center text-sm font-semibold text-rose-700 transition hover:bg-zinc-50"
              >
                Vedi tutti i risultati
              </button>
            </div>
          ) : (
            <div className="px-4 py-5 text-center">
              <p className="text-sm text-zinc-500">
                {loading ? "Ricerca in corso..." : `Nessun risultato per "${query}".`}
              </p>
              {!loading && (
                <button
                  type="button"
                  onClick={handleNavigateToSearch}
                  className="mt-2 text-sm font-semibold text-rose-700 transition hover:underline"
                >
                  Sfoglia tutti gli eventi →
                </button>
              )}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
