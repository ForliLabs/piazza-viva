"use client";

/**
 * MobileSearchSheet
 *
 * A search icon button visible on mobile and tablet (<xl) that opens a
 * full-width drop-down overlay containing the shared SearchBar component.
 *
 * Placement: header right-side controls (next to UserMenu / BottomNav on sm-lg).
 * Hidden on xl+ where SearchBar is already rendered inline in the header.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import SearchBar from "@/components/search-bar";

export default function MobileSearchSheet() {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  /*
   * Derive `open` from the pathname snapshot taken when the sheet was opened.
   * A pathname change (back/forward, link navigation to a different route)
   * makes `open` false without needing setState inside an effect.
   * Same-pathname navigations (search-param changes) are handled by the
   * `onNavigate` callback passed to <SearchBar />.
   */
  const [openedOnPathname, setOpenedOnPathname] = useState<string | null>(null);
  const open = openedOnPathname === pathname;

  /**
   * Unified close function used by the ✕ button, backdrop, Escape key and
   * the SearchBar onNavigate callback.
   *
   * Pass `restoreFocus: true` for user-initiated dismissals (Escape, backdrop,
   * ✕ button) so keyboard users land back on the trigger.
   * Pass false for navigation-induced closes so the browser can focus the new
   * page content naturally.
   */
  const close = useCallback((restoreFocus = false) => {
    setOpenedOnPathname(null);
    if (restoreFocus) {
      // Defer until the sheet unmounts so the trigger becomes the next target
      window.setTimeout(() => triggerRef.current?.focus(), 0);
    }
  }, []);

  // Prevent the page from scrolling behind the sheet while it is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Auto-focus the search input when the sheet opens
  useEffect(() => {
    if (!open) return;
    const input = containerRef.current?.querySelector<HTMLInputElement>("input[type='search']");
    if (input) {
      // Small delay so the element is fully rendered before focus
      const id = window.setTimeout(() => input.focus(), 50);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  // Close on Escape — restores focus to the trigger
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") close(true);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, close]);

  return (
    <>
      {/* Trigger button — hidden on xl+ where the inline SearchBar is visible */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpenedOnPathname(pathname)}
        aria-label="Apri ricerca"
        aria-expanded={open}
        // Only set aria-controls when the sheet is mounted; pointing at a
        // non-existent ID while closed confuses assistive technologies
        {...(open ? { "aria-controls": "mobile-search-sheet" } : {})}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-900 xl:hidden"
      >
        <svg
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </button>

      {open ? (
        <>
          {/* Backdrop */}
          <button
            type="button"
            className="fixed inset-0 z-[70] bg-zinc-950/40 xl:hidden"
            onClick={() => close(true)}
            aria-label="Chiudi ricerca"
            tabIndex={-1}
          />

          {/* Sheet */}
          <div
            id="mobile-search-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Cerca eventi"
            className="fixed inset-x-0 top-0 z-[80] border-b border-zinc-200 bg-white px-4 py-3 shadow-xl xl:hidden"
          >
            <div className="mx-auto flex max-w-2xl items-center gap-3" ref={containerRef}>
              <div className="flex-1">
                {/* onNavigate fires on any internal navigation so the sheet
                    closes even when only search-params change (same pathname) */}
                <SearchBar onNavigate={() => close(false)} />
              </div>
              <button
                type="button"
                onClick={() => close(true)}
                aria-label="Chiudi ricerca"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-900"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
