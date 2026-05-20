"use client";

import Link from "next/link";
import { type FormEvent, useMemo, useState } from "react";
import ImageUpload from "@/components/image-upload";
import { useToast } from "@/components/toast";

type VerificationRecord = {
  id: string;
  documentType: string;
  documentUrl: string;
  status: string;
  reviewNotes: string | null;
  reviewedAt: string | null;
  createdAt: string;
  tier: string;
};

type OrganizerVerificationPanelProps = {
  role: string;
  verificationTier: string;
  initialVerifications: VerificationRecord[];
};

const documentOptions = [
  { value: "partita_iva", label: "Partita IVA / visura" },
  { value: "association", label: "Associazione / APS / ETS" },
  { value: "municipal_letter", label: "Lettera o patrocinio istituzionale" },
] as const;

const tierOptions = [
  { value: "verified", label: "Organizzatore verificato" },
  { value: "municipal_partner", label: "Partner comunale" },
  { value: "featured_partner", label: "Partner premium" },
] as const;

const statusMeta: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  more_info: "bg-sky-50 text-sky-700 border-sky-200",
};

const statusLabel: Record<string, string> = {
  pending: "In revisione",
  approved: "Approvata",
  rejected: "Respinta",
  more_info: "Servono dettagli",
};

const tierLabel: Record<string, string> = {
  unverified: "Non verificato",
  verified: "Organizzatore verificato",
  municipal_partner: "Partner comunale",
  featured_partner: "Partner premium",
};

export default function OrganizerVerificationPanel({
  role,
  verificationTier,
  initialVerifications,
}: OrganizerVerificationPanelProps) {
  const toast = useToast();
  const [verifications, setVerifications] = useState(initialVerifications);
  const [documentType, setDocumentType] = useState<(typeof documentOptions)[number]["value"]>("partita_iva");
  const [tier, setTier] = useState<(typeof tierOptions)[number]["value"]>("verified");
  const [documentUrl, setDocumentUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const hasPendingRequest = useMemo(
    () => verifications.some((verification) => verification.status === "pending"),
    [verifications],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || !documentUrl) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentType,
          documentUrl,
          tier,
        }),
      });
      const payload = (await response.json()) as {
        error?: string;
        verification?: {
          id: string;
          documentType: string;
          documentUrl: string;
          status: string;
          reviewNotes: string | null;
          reviewedAt: string | null;
          createdAt: string;
          tier: string;
        };
      };

      if (!response.ok || !payload.verification) {
        throw new Error(payload.error || "Impossibile inviare la richiesta di verifica.");
      }

      setVerifications((current) => [
        {
          ...payload.verification!,
          reviewedAt: payload.verification?.reviewedAt || null,
        },
        ...current,
      ]);
      setDocumentUrl("");
      toast.success("Richiesta di verifica inviata al team di moderazione.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Impossibile inviare la richiesta di verifica.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (role !== "organizer" && role !== "admin") {
    return (
      <section className="space-y-4 rounded-[32px] border border-zinc-200 bg-white p-8 shadow-sm">
        <div>
          <h2 className="text-xl font-semibold text-zinc-950">Verifica organizzatore</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            Quando inizi a proporre eventi o vuoi gestire venue, puoi richiedere il badge di affidabilità direttamente da qui.
          </p>
        </div>
        <Link
          href="/organizers/join"
          className="inline-flex rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          Scopri il percorso organizer
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-6 rounded-[32px] border border-zinc-200 bg-white p-8 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-zinc-950">Verifica organizzatore</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            Carica un documento, scegli il livello richiesto e tieni traccia delle note del team senza uscire dal profilo.
          </p>
        </div>
        <span className="rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-semibold text-zinc-700">
          {tierLabel[verificationTier] || tierLabel.unverified}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-5 rounded-[24px] border border-zinc-200 bg-zinc-50 p-5 lg:grid-cols-2">
        <label className="block text-sm font-medium text-zinc-700">
          Tipo documento
          <select
            value={documentType}
            onChange={(event) => setDocumentType(event.target.value as (typeof documentOptions)[number]["value"])}
            className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          >
            {documentOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-zinc-700">
          Livello richiesto
          <select
            value={tier}
            onChange={(event) => setTier(event.target.value as (typeof tierOptions)[number]["value"])}
            className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          >
            {tierOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div className="lg:col-span-2">
          <ImageUpload
            onUpload={setDocumentUrl}
            currentUrl={documentUrl || null}
            label="Documento o attestazione"
          />
          <p className="mt-2 text-xs text-zinc-500">
            Carica uno screenshot o una scansione leggibile. Supportiamo immagini JPEG, PNG o WebP fino a 5MB.
          </p>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-zinc-500">
            {hasPendingRequest
              ? "Hai già una richiesta in revisione: puoi inviarne una nuova appena il team avrà risposto."
              : "Il team vedrà il documento, il livello richiesto e potrà lasciarti note direttamente qui."}
          </p>
          <button
            type="submit"
            disabled={loading || !documentUrl || hasPendingRequest}
            className="rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:bg-zinc-400"
          >
            {loading ? "Invio..." : "Invia richiesta"}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Storico richieste</h3>
        {verifications.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-zinc-300 px-5 py-8 text-sm text-zinc-500">
            Nessuna richiesta inviata finora.
          </div>
        ) : (
          verifications.map((verification) => (
            <article key={verification.id} className="rounded-[24px] border border-zinc-200 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-zinc-950">
                    {documentOptions.find((option) => option.value === verification.documentType)?.label || verification.documentType}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Richiesto il {new Date(verification.createdAt).toLocaleDateString("it-IT", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })} · livello {tierLabel[verification.tier] || verification.tier}
                  </p>
                </div>
                <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta[verification.status] || "border-zinc-200 bg-zinc-50 text-zinc-600"}`}>
                  {statusLabel[verification.status] || verification.status}
                </span>
              </div>
              <a
                href={verification.documentUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex text-sm font-semibold text-rose-700 underline underline-offset-2"
              >
                Apri documento caricato
              </a>
              {verification.reviewNotes ? (
                <div className="mt-4 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-4 text-sm text-zinc-700">
                  <p className="font-semibold text-zinc-950">Note del team</p>
                  <p className="mt-2 leading-6">{verification.reviewNotes}</p>
                </div>
              ) : null}
            </article>
          ))
        )}
      </div>
    </section>
  );
}
