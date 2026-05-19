"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, CircleCheckBig, Hourglass, Users } from "lucide-react";

import { useToast } from "@/components/toast";

type WaitlistButtonProps = {
  eventId: string;
  isSoldOut: boolean;
};

export default function WaitlistButton({ eventId, isSoldOut }: WaitlistButtonProps) {
  const router = useRouter();
  const toast = useToast();
  const [position, setPosition] = useState<number | null>(null);
  const [depth, setDepth] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadWaitlistState = useCallback(async () => {
    if (!isSoldOut) {
      return;
    }

    try {
      const response = await fetch(`/api/waitlist?eventId=${eventId}`, {
        cache: "no-store",
      });
      const data = (await response.json()) as {
        depth?: number;
        position?: number | null;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || "Impossibile caricare la lista d'attesa.");
      }

      setPosition(data.position ?? null);
      setDepth(data.depth ?? 0);
      setError(null);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Impossibile caricare la lista d'attesa.",
      );
    }
  }, [eventId, isSoldOut]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadWaitlistState();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [loadWaitlistState]);

  if (!isSoldOut) {
    return null;
  }

  async function handleJoin() {
    setLoading(true);
    setError(null);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId }),
      });
      const data = (await response.json()) as {
        position?: number;
        error?: string;
      };

      if (response.status === 401) {
        toast.info("Accedi per entrare nella lista d'attesa.");
        router.push("/auth/login");
        return;
      }

      if (!response.ok || typeof data.position !== "number") {
        throw new Error(data.error || "Non siamo riusciti a registrarti in lista d'attesa.");
      }

      const nextPosition = data.position;
      setPosition(nextPosition);
      setDepth((current) => Math.max(current + 1, nextPosition));
      setStatusMessage(`Sei entrato in lista d'attesa. Posizione attuale: #${nextPosition}.`);
      toast.success("Ti abbiamo aggiunto alla lista d'attesa.");
    } catch (joinError) {
      const message =
        joinError instanceof Error
          ? joinError.message
          : "Non siamo riusciti a registrarti in lista d'attesa.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLeave() {
    setLoading(true);
    setError(null);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, action: "leave" }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Non siamo riusciti a rimuoverti dalla lista d'attesa.");
      }

      setPosition(null);
      setDepth((current) => Math.max(0, current - 1));
      setStatusMessage("Hai lasciato la lista d'attesa.");
      toast.info("Hai lasciato la lista d'attesa.");
    } catch (leaveError) {
      const message =
        leaveError instanceof Error
          ? leaveError.message
          : "Non siamo riusciti a rimuoverti dalla lista d'attesa.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-[28px] border border-amber-200 bg-amber-50 p-5">
      <div className="flex items-start gap-3">
        <div className="rounded-full bg-amber-100 p-2 text-amber-700">
          <Hourglass className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="flex-1 space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-amber-800">
              Capienza esaurita
            </p>
            <h3 className="text-xl font-semibold text-zinc-950">
              Entra in lista d&apos;attesa
            </h3>
            <p className="text-sm leading-6 text-amber-900/90">
              Ti avviseremo non appena si libera un posto. Se sei già in coda,
              mantieni il codice a portata di mano per tornare a controllare la tua posizione.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white px-4 py-2 text-sm font-semibold text-amber-800">
            <Users className="h-4 w-4" aria-hidden="true" />
            {depth > 0
              ? `${depth} ${depth === 1 ? "persona in attesa" : "persone in attesa"}`
              : "Sarai il primo in lista d'attesa"}
          </div>

          {position ? (
            <div className="rounded-[24px] border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-900">
              <div className="flex items-start gap-2">
                <CircleCheckBig className="mt-0.5 h-4 w-4" aria-hidden="true" />
                <div>
                  <p className="font-semibold">
                    Sei in posizione <strong>#{position}</strong>.
                  </p>
                  <p className="mt-1 leading-6">
                    Quando si libera un posto, PiazzaViva potrà avvisarti e
                    permetterti di completare la prenotazione.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleLeave()}
                disabled={loading}
                className="mt-4 rounded-full border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-60"
              >
                {loading ? "Aggiornamento..." : "Lascia la lista d'attesa"}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => void handleJoin()}
              disabled={loading}
              className="w-full rounded-full bg-amber-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60"
            >
              {loading ? "Registrazione in corso..." : "Iscriviti alla lista d'attesa"}
            </button>
          )}

          {statusMessage ? (
            <p className="text-sm text-amber-900" aria-live="polite">
              {statusMessage}
            </p>
          ) : null}

          {error ? (
            <div className="rounded-[24px] border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700" role="alert">
              <div className="flex items-start gap-2">
                <CircleAlert className="mt-0.5 h-4 w-4" aria-hidden="true" />
                <div>
                  <p>{error}</p>
                  <button
                    type="button"
                    onClick={() => void loadWaitlistState()}
                    className="mt-3 font-semibold underline"
                  >
                    Riprova
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
