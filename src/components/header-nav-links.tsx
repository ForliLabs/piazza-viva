"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/events", label: "Eventi" },
  { href: "/feed", label: "Feed" },
  { href: "/demand", label: "Richieste" },
  { href: "/venues", label: "Luoghi" },
  { href: "/calendar", label: "Calendario" },
  { href: "/map", label: "Mappa" },
  { href: "/events/create", label: "Pubblica evento" },
];

/**
 * Mirrors the active-path logic used in BottomNav.
 * "/" is exact-match only; all other paths use a startsWith prefix check so
 * that sub-pages (e.g. /events/123) keep the parent tab highlighted.
 */
function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Client-side nav link list for the desktop header.
 * Uses `usePathname` to add an active-state ring + `aria-current="page"`,
 * matching the behaviour already present in BottomNav.
 */
export default function HeaderNavLinks() {
  const pathname = usePathname();

  return (
    <>
      {navigation.map((item) => {
        const active = isActivePath(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition",
              active
                ? "bg-zinc-950 text-white"
                : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}
