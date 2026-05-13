"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type DashboardNavItem = {
  href: string;
  label: string;
  icon: string;
};

type DashboardNavProps = {
  title: string;
  subtitle: string;
  items: DashboardNavItem[];
};

export default function DashboardNav({ title, subtitle, items }: DashboardNavProps) {
  const pathname = usePathname();

  return (
    <>
      <div className="border-b border-zinc-200 bg-white lg:hidden">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-lg font-bold text-zinc-950">{title}</p>
              <p className="text-xs text-zinc-500">{subtitle}</p>
            </div>
            <Link href="/" className="text-sm font-semibold text-zinc-500 hover:text-zinc-700">
              Torna al sito
            </Link>
          </div>
          <nav className="flex gap-2 overflow-x-auto pb-1" aria-label="Navigazione dashboard mobile">
            {items.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "border-rose-200 bg-rose-50 text-rose-700"
                      : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950",
                  )}
                >
                  <span className="mr-2" aria-hidden="true">
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <aside className="hidden w-64 flex-shrink-0 border-r border-zinc-200 bg-white lg:block">
        <div className="flex h-full flex-col">
          <div className="border-b border-zinc-200 px-6 py-4">
            <p className="text-lg font-bold text-zinc-950">{title}</p>
            <p className="text-xs text-zinc-500">{subtitle}</p>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Navigazione dashboard">
            {items.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-rose-50 text-rose-700"
                      : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950",
                  )}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="border-t border-zinc-200 px-6 py-4">
            <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-700">
              ← Torna al sito
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
