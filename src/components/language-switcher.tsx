"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const localeLabels: Record<string, string> = {
  it: "🇮🇹 IT",
  en: "🇬🇧 EN",
};

export default function LanguageSwitcher({ currentLocale }: { currentLocale: string }) {
  const router = useRouter();
  const [switching, setSwitching] = useState(false);

  async function switchLocale(locale: string) {
    if (locale === currentLocale || switching) return;
    setSwitching(true);
    try {
      await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale }),
      });
      router.refresh();
    } catch {
      // silent
    } finally {
      setSwitching(false);
    }
  }

  return (
    <div className="flex items-center gap-1">
      {Object.entries(localeLabels).map(([locale, label]) => (
        <button
          key={locale}
          type="button"
          onClick={() => switchLocale(locale)}
          disabled={switching}
          className={`rounded-lg px-2 py-1 text-xs font-semibold transition ${
            currentLocale === locale
              ? "bg-zinc-950 text-white"
              : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
