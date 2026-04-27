import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getAIUsageStats } from "@/lib/ai";

export const dynamic = "force-dynamic";

export default async function AdminAIPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/");

  const stats = getAIUsageStats();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
          AI Content Intelligence
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Classificazione, enhancement e ricerca intelligente
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className={`rounded-2xl border p-6 shadow-sm ${stats.configured ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`}>
          <p className="text-sm font-medium text-zinc-500">Stato</p>
          <p className="mt-2 text-xl font-bold text-zinc-950">
            {stats.configured ? "✅ Configurato" : "⚠️ Non configurato"}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Modello: {stats.model}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-zinc-500">Richieste totali</p>
          <p className="mt-2 text-3xl font-bold text-zinc-950">{stats.totalRequests}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-zinc-500">Token utilizzati</p>
          <p className="mt-2 text-3xl font-bold text-zinc-950">
            {stats.totalTokensUsed.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-zinc-500">Costo stimato</p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">
            ${stats.estimatedCost.toFixed(3)}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h2 className="text-xl font-semibold text-zinc-950">Funzionalità AI</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-zinc-100 p-5">
            <h3 className="font-semibold text-zinc-950">🏷️ Classificazione automatica</h3>
            <p className="mt-2 text-sm text-zinc-600">
              Classifica eventi scrappati nelle 8 categorie usando LLM.
              Fallback a keyword matching quando API non disponibile.
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              Endpoint: POST /api/ai/classify
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-100 p-5">
            <h3 className="font-semibold text-zinc-950">✨ Enhancement descrizioni</h3>
            <p className="mt-2 text-sm text-zinc-600">
              Espande descrizioni brevi (&lt;100 char) in copy ricco e coinvolgente
              mantenendo l&apos;accuratezza fattuale.
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              Endpoint: POST /api/ai/enhance
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-100 p-5">
            <h3 className="font-semibold text-zinc-950">🔍 Ricerca NLU</h3>
            <p className="mt-2 text-sm text-zinc-600">
              Interpreta query in linguaggio naturale come &quot;cosa fare stasera con bambini&quot;
              e le converte in filtri strutturati.
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              Endpoint: GET /api/ai/search?q=...
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-100 p-5">
            <h3 className="font-semibold text-zinc-950">🌐 Traduzione automatica</h3>
            <p className="mt-2 text-sm text-zinc-600">
              Traduce descrizioni IT↔EN on-demand con cache.
              Supporta il sistema i18n esistente.
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              Endpoint: POST /api/ai/translate
            </p>
          </div>
        </div>
      </div>

      {!stats.configured && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h3 className="font-semibold text-amber-900">Configurazione richiesta</h3>
          <p className="mt-2 text-sm text-amber-700">
            Imposta la variabile d&apos;ambiente <code className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-mono">OPENAI_API_KEY</code> per
            attivare le funzionalità AI. Costo stimato: ~$0.15 per 10.000 classificazioni.
          </p>
        </div>
      )}
    </div>
  );
}
