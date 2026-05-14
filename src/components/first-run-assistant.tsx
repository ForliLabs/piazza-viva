"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import InterestPicker from "@/components/interest-picker";
import { useToast } from "@/components/toast";
import type { EventCategory } from "@/lib/types";

type OnboardingResponse = {
  authenticated: boolean;
  completion: number;
  state: {
    shouldShowSoftPrompt: boolean;
    shouldShowInterestPicker: boolean;
    interests: string[];
  };
};

const VIEW_COUNT_KEY = "pv_view_count";
const GUEST_INTERESTS_KEY = "pv_guest_interests";

function readGuestInterests() {
  if (typeof window === "undefined") {
    return [] as string[];
  }

  try {
    const raw = localStorage.getItem(GUEST_INTERESTS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export default function FirstRunAssistant({ isAuthenticated }: { isAuthenticated: boolean }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { success, info, error } = useToast();
  const [data, setData] = useState<OnboardingResponse | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const isHiddenRoute =
    pathname.startsWith("/auth") || pathname.startsWith("/admin") || pathname.startsWith("/dashboard");

  useEffect(() => {
    if (isHiddenRoute) {
      return;
    }

    const nextViews = Number(localStorage.getItem(VIEW_COUNT_KEY) || "0") + 1;
    localStorage.setItem(VIEW_COUNT_KEY, String(nextViews));

    const guestInterests = readGuestInterests();
    const params = new URLSearchParams({ views: String(nextViews) });
    if (guestInterests.length > 0) {
      params.set("interests", guestInterests.join(","));
    }

    let active = true;

    async function loadOnboarding() {
      try {
        const response = await fetch(`/api/onboarding?${params.toString()}`, { cache: "no-store" });
        if (!response.ok) {
          throw new Error("Impossibile caricare lo stato di onboarding.");
        }
        const payload = (await response.json()) as OnboardingResponse;
        if (active) {
          setData(payload);
        }
      } catch {
        if (active) {
          setData(null);
        }
      }
    }

    void loadOnboarding();

    return () => {
      active = false;
    };
  }, [isHiddenRoute, pathname]);

  useEffect(() => {
    if (searchParams.get("welcome") !== "1") {
      return;
    }

    const timeout = window.setTimeout(() => {
      setShowPicker(true);
      setDismissed(false);
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [searchParams]);

  const guestInterests = useMemo(() => readGuestInterests(), [pathname]);
  const shouldRenderBanner =
    !dismissed &&
    !!data &&
    ((isAuthenticated && data.state.shouldShowInterestPicker) ||
      (!isAuthenticated && (data.state.shouldShowSoftPrompt || data.state.shouldShowInterestPicker)));

  async function handleComplete(interests: EventCategory[]) {
    setSaving(true);

    try {
      if (isAuthenticated) {
        const response = await fetch("/api/onboarding/interests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ interests }),
        });
        const payload = (await response.json()) as { error?: string };
        if (!response.ok) {
          throw new Error(payload.error || "Non siamo riusciti a salvare i tuoi interessi.");
        }
        success("Suggerimenti personalizzati attivati.");
      } else {
        localStorage.setItem(GUEST_INTERESTS_KEY, JSON.stringify(interests));
        info("Preferenze salvate sul dispositivo. Crea un account per sincronizzarle ovunque.", 5000);
      }

      setData((current) =>
        current
          ? {
              ...current,
              state: {
                ...current.state,
                interests,
                shouldShowSoftPrompt: false,
                shouldShowInterestPicker: false,
              },
            }
          : current,
      );
      setShowPicker(false);
      setDismissed(true);
    } catch (submissionError) {
      error(
        submissionError instanceof Error
          ? submissionError.message
          : "Non siamo riusciti a salvare i tuoi interessi.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (isHiddenRoute) {
    return null;
  }

  if (!shouldRenderBanner) {
    return showPicker ? (
      <InterestPicker
        onComplete={(interests) => {
          void handleComplete(interests);
        }}
        onDismiss={() => setShowPicker(false)}
      />
    ) : null;
  }

  return (
    <>
      <aside className="fixed bottom-24 left-4 right-4 z-40 rounded-[28px] border border-zinc-200 bg-white/95 p-5 shadow-xl backdrop-blur md:left-auto md:right-4 md:w-[360px]">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-rose-700">
          {isAuthenticated ? "Personalizza l'esperienza" : "Prima volta su PiazzaViva?"}
        </p>
        <h2 className="mt-3 text-xl font-semibold tracking-tight text-zinc-950">
          {isAuthenticated ? "Scegli i tuoi interessi" : "Inizia con il piede giusto"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          {isAuthenticated
            ? "Più ci racconti cosa ami, più la piattaforma saprà suggerirti eventi, feed e appuntamenti utili."
            : "Crea un account, seleziona i temi che ti piacciono e salva gli eventi da tenere d'occhio questa settimana."}
        </p>
        {!isAuthenticated && guestInterests.length > 0 ? (
          <p className="mt-3 text-xs text-zinc-500">
            Hai già selezionato {guestInterests.length} preferenze su questo dispositivo.
          </p>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setShowPicker(true)}
            disabled={saving}
            className="rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:bg-zinc-400"
          >
            {isAuthenticated ? "Scegli interessi" : "Seleziona interessi"}
          </button>
          <Link
            href={isAuthenticated ? "/profile" : "/auth/register"}
            className="rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
          >
            {isAuthenticated ? "Apri il profilo" : "Crea account"}
          </Link>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="text-sm font-medium text-zinc-500 transition hover:text-zinc-800"
          >
            Più tardi
          </button>
        </div>
      </aside>
      {showPicker ? (
        <InterestPicker
          onComplete={(interests) => {
            void handleComplete(interests);
          }}
          onDismiss={() => setShowPicker(false)}
        />
      ) : null}
    </>
  );
}
