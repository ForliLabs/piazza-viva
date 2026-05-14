"use client";

import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { FocusTrap, LiveRegion, useReducedMotion } from "@/components/a11y-utils";
import { filterPaletteCommands, getPaletteCommands, type PaletteCommand } from "@/lib/command-palette";
import { getCategoryMeta, type EventRecord } from "@/lib/types";

type CommandPaletteProps = {
  isAuthenticated: boolean;
  userRole?: string | null;
};

type PaletteItem = {
  key: string;
  label: string;
  description: string;
  href: string;
  group: string;
  hint?: string;
  categoryBadge?: string;
  categoryLabel?: string;
};

function isTypingTarget(target: EventTarget | null) {
  const element = target as HTMLElement | null;
  if (!element) return false;

  const tagName = element.tagName.toLowerCase();
  return (
    tagName === "input" ||
    tagName === "textarea" ||
    tagName === "select" ||
    element.isContentEditable
  );
}

function commandToItem(command: PaletteCommand): PaletteItem {
  return {
    key: `command-${command.id}`,
    label: command.label,
    description: command.description,
    href: command.href,
    group: command.group,
    hint: command.hint,
  };
}

function eventToItem(event: EventRecord): PaletteItem {
  const category = getCategoryMeta(event.category);
  return {
    key: `event-${event.id}`,
    label: event.title,
    description: `${event.venue} · ${new Date(event.startDate).toLocaleDateString("it-IT", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    })}`,
    href: `/events/${event.id}`,
    group: "Eventi",
    categoryBadge: category.badge,
    categoryLabel: category.label,
  };
}

export default function CommandPalette({ isAuthenticated, userRole }: CommandPaletteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const helpId = `${listboxId}-help`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [eventResults, setEventResults] = useState<EventRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const commands = useMemo(
    () => getPaletteCommands({ isAuthenticated, userRole }),
    [isAuthenticated, userRole],
  );
  const filteredCommands = useMemo(
    () => filterPaletteCommands(commands, query),
    [commands, query],
  );
  const items = useMemo(
    () => [...filteredCommands.map(commandToItem), ...eventResults.map(eventToItem)],
    [eventResults, filteredCommands],
  );
  const activeIndex = items.length === 0 ? -1 : Math.min(selectedIndex, items.length - 1);
  const activeDescendant = activeIndex >= 0 ? items[activeIndex]?.key : undefined;
  const statusMessage = useMemo(() => {
    if (!open) return "Palette comandi chiusa.";
    if (loading) return "Ricerca eventi in corso.";
    if (fetchError) return fetchError;
    if (items.length === 0) return "Nessun risultato disponibile.";
    return `${items.length} risultati disponibili nella command palette.`;
  }, [fetchError, items.length, loading, open]);

  function openPalette() {
    setOpen(true);
    setSelectedIndex(0);
  }

  function closePalette() {
    setOpen(false);
    setQuery("");
    setSelectedIndex(-1);
    setEventResults([]);
    setFetchError(null);
    setLoading(false);
  }

  function navigateTo(href: string) {
    closePalette();
    router.push(href);
  }

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      const shortcutKey = event.key.toLowerCase();
      const wantsPalette = (event.metaKey || event.ctrlKey) && shortcutKey === "k";
      const wantsQuickSearch = shortcutKey === "/" && !event.metaKey && !event.ctrlKey && !event.altKey;

      if (!wantsPalette && !(wantsQuickSearch && !isTypingTarget(event.target))) {
        return;
      }

      event.preventDefault();

      if (open) {
        closePalette();
        return;
      }

      openPalette();
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [open]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const timeout = window.setTimeout(() => inputRef.current?.focus(), reducedMotion ? 0 : 30);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.clearTimeout(timeout);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, reducedMotion]);

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      return undefined;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setFetchError(null);

      try {
        const response = await fetch(`/api/events/search?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("La ricerca eventi non è disponibile in questo momento.");
        }

        const data = (await response.json()) as { events?: EventRecord[] };
        setEventResults((data.events || []).slice(0, 5));
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setEventResults([]);
        setFetchError(
          error instanceof Error ? error.message : "La ricerca eventi non è disponibile in questo momento.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 220);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [open, query]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const timeout = window.setTimeout(() => closePalette(), 0);
    return () => window.clearTimeout(timeout);
  }, [open, pathname]);

  function handleInputChange(value: string) {
    setQuery(value);
    setSelectedIndex(0);

    if (value.trim().length < 2) {
      setEventResults([]);
      setFetchError(null);
      setLoading(false);
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((current) => {
        if (items.length === 0) return -1;
        return Math.min(current + 1, items.length - 1);
      });
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex((current) => Math.max(current - 1, 0));
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      if (activeIndex >= 0 && items[activeIndex]) {
        navigateTo(items[activeIndex].href);
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closePalette();
    }
  }

  return (
    <>
      <LiveRegion message={statusMessage} />
      <button
        type="button"
        onClick={openPalette}
        className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-keyshortcuts="Meta+K Control+K /"
        aria-label="Apri command palette"
      >
        <svg className="h-4 w-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z" />
        </svg>
        <span className="hidden sm:inline">Comandi</span>
        <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs text-zinc-500">
          ⌘/Ctrl K
        </span>
      </button>

      {open ? (
        <div className="fixed inset-0 z-[80] flex items-start justify-center bg-zinc-950/55 px-4 py-6 backdrop-blur-sm sm:py-12">
          <button
            type="button"
            className="absolute inset-0"
            onClick={closePalette}
            aria-label="Chiudi command palette"
          />
          <FocusTrap active={open} onEscape={closePalette}>
            <div
              id={listboxId}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${listboxId}-title`}
              aria-describedby={helpId}
              className="relative z-[81] flex w-full max-w-2xl flex-col overflow-hidden rounded-[32px] border border-zinc-200 bg-white shadow-2xl"
            >
              <div className="border-b border-zinc-100 px-5 py-4 sm:px-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-rose-700">Navigazione rapida</p>
                    <h2 id={`${listboxId}-title`} className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">
                      Command palette
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={closePalette}
                    className="rounded-full border border-zinc-200 p-2 text-zinc-500 transition hover:bg-zinc-50 hover:text-zinc-800"
                    aria-label="Chiudi command palette"
                  >
                    ✕
                  </button>
                </div>
                <p id={helpId} className="mt-3 text-sm leading-6 text-zinc-600">
                  Usa ⌘/Ctrl + K per aprire la palette, digita per cercare, muoviti con ↑ ↓ e premi Invio per aprire una destinazione.
                </p>
              </div>

              <div className="border-b border-zinc-100 px-5 py-4 sm:px-6">
                <label htmlFor={`${listboxId}-input`} className="sr-only">
                  Cerca comandi o eventi
                </label>
                <input
                  ref={inputRef}
                  id={`${listboxId}-input`}
                  type="search"
                  value={query}
                  onChange={(event) => handleInputChange(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Cerca comandi, eventi, venue o azioni rapide…"
                  aria-autocomplete="list"
                  aria-controls={`${listboxId}-options`}
                  aria-activedescendant={activeDescendant}
                  className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                />
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-zinc-500">
                  <span className="rounded-full bg-zinc-100 px-2.5 py-1">/ apre la ricerca veloce</span>
                  <span className="rounded-full bg-zinc-100 px-2.5 py-1">⌘/Ctrl + K mostra tutte le destinazioni</span>
                </div>
              </div>

              <div className="max-h-[60vh] overflow-y-auto px-3 py-3 sm:px-4" role="listbox" id={`${listboxId}-options`}>
                {items.length > 0 ? (
                  items.map((item, index) => {
                    const showHeading = index === 0 || items[index - 1]?.group !== item.group;
                    const active = index === activeIndex;

                    return (
                      <Fragment key={item.key}>
                        {showHeading ? (
                          <p className="px-3 pb-2 pt-4 text-xs font-semibold uppercase tracking-[0.24em] text-zinc-400 first:pt-1">
                            {item.group}
                          </p>
                        ) : null}
                        <button
                          type="button"
                          id={item.key}
                          role="option"
                          aria-selected={active}
                          onClick={() => navigateTo(item.href)}
                          onMouseEnter={() => setSelectedIndex(index)}
                          className={`flex w-full items-start justify-between gap-3 rounded-[24px] px-3 py-3 text-left transition ${
                            active ? "bg-zinc-950 text-white" : "text-zinc-800 hover:bg-zinc-50"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold">{item.label}</span>
                              {item.categoryBadge && item.categoryLabel ? (
                                <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${active ? "border-white/30 bg-white/10 text-white" : item.categoryBadge}`}>
                                  {item.categoryLabel}
                                </span>
                              ) : null}
                              {item.hint ? (
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                  active ? "bg-white/10 text-white/80" : "bg-zinc-100 text-zinc-500"
                                }`}>
                                  {item.hint}
                                </span>
                              ) : null}
                            </div>
                            <p className={`mt-1 text-sm leading-6 ${active ? "text-white/75" : "text-zinc-600"}`}>
                              {item.description}
                            </p>
                          </div>
                          <span className={`pt-1 text-xs font-semibold ${active ? "text-white/70" : "text-zinc-400"}`}>
                            ↵
                          </span>
                        </button>
                      </Fragment>
                    );
                  })
                ) : (
                  <div className="rounded-[28px] border border-dashed border-zinc-200 bg-zinc-50 px-5 py-8 text-center">
                    <p className="text-base font-semibold text-zinc-950">Nessun risultato disponibile</p>
                    <p className="mt-2 text-sm leading-6 text-zinc-600">
                      Prova con “eventi”, “mappa”, “dashboard” oppure il nome di un artista o venue.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigateTo("/events")}
                      className="mt-5 rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
                    >
                      Vai agli eventi
                    </button>
                  </div>
                )}
                {loading ? (
                  <p className="px-3 py-3 text-xs font-medium text-zinc-500">Ricerca eventi in corso…</p>
                ) : null}
              </div>
            </div>
          </FocusTrap>
        </div>
      ) : null}
    </>
  );
}
