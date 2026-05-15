"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import CitySelector from "@/components/city-selector";
import { cn } from "@/lib/utils";

type BottomNavProps = {
  isAuthenticated: boolean;
  userRole?: string | null;
};

const primaryTabs = [
  {
    href: "/",
    label: "Home",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955a1.126 1.126 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
      </svg>
    ),
  },
  {
    href: "/events",
    label: "Eventi",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
      </svg>
    ),
  },
  {
    href: "/map",
    label: "Mappa",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z" />
      </svg>
    ),
  },
  {
    href: "/events/create",
    label: "Crea",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
    ),
  },
] as const;

function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export default function BottomNav({ isAuthenticated, userRole }: BottomNavProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const moreLinks = useMemo(() => {
    const links = [
      { href: "/feed", label: "Feed locale" },
      { href: "/demand", label: "Demand board" },
      { href: "/venues", label: "Venue" },
      { href: "/calendar", label: "Calendario" },
      { href: isAuthenticated ? "/profile" : "/auth/login", label: isAuthenticated ? "Profilo" : "Accedi" },
    ];

    if (userRole === "organizer" || userRole === "admin") {
      links.push({ href: "/dashboard", label: "Dashboard" });
    }

    if (userRole === "admin") {
      links.push({ href: "/admin", label: "Admin" });
    }

    return links;
  }, [isAuthenticated, userRole]);

  const moreActive = moreLinks.some((link) => isActivePath(pathname, link.href));

  useEffect(() => {
    const timeout = window.setTimeout(() => setOpen(false), 0);
    return () => window.clearTimeout(timeout);
  }, [pathname]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open]);

  if (pathname.startsWith("/dashboard") || pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-200 bg-white/95 backdrop-blur-md lg:hidden"
        aria-label="Navigazione mobile"
      >
        <div className="grid grid-cols-5 items-center gap-1 px-2 pb-[env(safe-area-inset-bottom)] pt-1.5">
          {primaryTabs.map((tab) => {
            const active = isActivePath(pathname, tab.href);

            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "flex min-h-[48px] min-w-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1.5 text-[11px] font-semibold transition-colors",
                  active ? "bg-rose-50 text-rose-700" : "text-zinc-500 hover:text-zinc-800",
                )}
                aria-current={active ? "page" : undefined}
              >
                <span className={cn("transition-transform", active && "scale-110")}>{tab.icon}</span>
                <span>{tab.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            className={cn(
              "flex min-h-[48px] min-w-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1.5 text-[11px] font-semibold transition-colors",
              open || moreActive ? "bg-rose-50 text-rose-700" : "text-zinc-500 hover:text-zinc-800",
            )}
            aria-expanded={open}
            aria-controls="mobile-more-menu"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
            <span>Altro</span>
          </button>
        </div>
      </nav>

      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-50 bg-zinc-950/40 lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Chiudi menu mobile"
          />
          <div className="fixed inset-x-0 bottom-0 z-[60] rounded-t-[32px] border border-zinc-200 bg-white p-6 shadow-2xl lg:hidden" role="dialog" aria-modal="true" id="mobile-more-menu" aria-label="Altre destinazioni">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-700">Navigazione completa</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">Tutto quello che ti serve</h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full border border-zinc-200 p-2 text-zinc-500 transition hover:bg-zinc-50 hover:text-zinc-800"
                aria-label="Chiudi"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="mt-5 rounded-[24px] bg-zinc-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Città</p>
              <div className="mt-3">
                <CitySelector />
              </div>
            </div>
            <div className="mt-5 grid gap-2">
              {moreLinks.map((link) => {
                const active = isActivePath(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "rounded-[20px] border px-4 py-3 text-sm font-semibold transition",
                      active
                        ? "border-rose-200 bg-rose-50 text-rose-700"
                        : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
