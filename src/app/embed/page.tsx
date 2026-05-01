import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Embed Widget — PiazzaViva",
  description: "Integra gli eventi di PiazzaViva nel tuo sito web con il widget embeddabile.",
};

export default function EmbedPage() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it";

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 lg:px-8">
      <h1 className="text-3xl font-bold text-zinc-950">Widget Embeddabile</h1>
      <p className="mt-2 text-zinc-600">
        Mostra gli eventi di PiazzaViva sul tuo sito web. Copia il codice qui sotto e incollalo nel tuo HTML.
      </p>

      {/* Widget Preview */}
      <section className="mt-10">
        <h2 className="text-lg font-semibold text-zinc-950">Anteprima</h2>
        <div className="mt-4 rounded-2xl border border-zinc-200 bg-white p-6">
          <iframe
            src={`${baseUrl}/api/embed?city=Forlì&limit=5&theme=light`}
            width="100%"
            height="400"
            style={{ border: "none", borderRadius: "12px" }}
            title="PiazzaViva Widget Preview"
          />
        </div>
      </section>

      {/* Code snippets */}
      <section className="mt-10 space-y-8">
        <div>
          <h2 className="text-lg font-semibold text-zinc-950">Codice Base</h2>
          <p className="mt-1 text-sm text-zinc-600">Copia e incolla questo codice nel tuo sito:</p>
          <pre className="mt-4 overflow-x-auto rounded-xl bg-zinc-950 p-4 text-sm text-zinc-300">
{`<iframe
  src="${baseUrl}/api/embed?city=Forlì&limit=5&theme=light"
  width="100%"
  height="400"
  style="border:none;border-radius:12px"
  title="Eventi a Forlì — PiazzaViva"
></iframe>`}
          </pre>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-950">Tema Scuro</h2>
          <pre className="mt-4 overflow-x-auto rounded-xl bg-zinc-950 p-4 text-sm text-zinc-300">
{`<iframe
  src="${baseUrl}/api/embed?city=Forlì&limit=5&theme=dark"
  width="100%"
  height="400"
  style="border:none;border-radius:12px"
  title="Eventi a Forlì — PiazzaViva"
></iframe>`}
          </pre>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-950">Filtro per Categoria</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Categorie disponibili: <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs">musica</code>{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs">cultura</code>{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs">cibo</code>{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs">sport</code>{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs">universita</code>{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs">famiglia</code>{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs">tradizione</code>{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs">social</code>
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl bg-zinc-950 p-4 text-sm text-zinc-300">
{`<iframe
  src="${baseUrl}/api/embed?city=Forlì&category=musica&limit=5"
  width="100%"
  height="400"
  style="border:none;border-radius:12px"
  title="Concerti a Forlì — PiazzaViva"
></iframe>`}
          </pre>
        </div>
      </section>

      {/* Public API docs */}
      <section className="mt-16">
        <h2 className="text-2xl font-bold text-zinc-950">API Pubblica</h2>
        <p className="mt-2 text-zinc-600">
          Accedi ai dati di PiazzaViva via REST API. Richiedi un API key scrivendo a{" "}
          <a href="mailto:api@piazzaviva.it" className="text-zinc-950 underline">api@piazzaviva.it</a>.
        </p>

        <div className="mt-8 space-y-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">GET</span>
              <code className="text-sm font-mono">/api/public/events</code>
            </div>
            <p className="mt-2 text-sm text-zinc-600">Lista eventi pubblicati. Supporta filtri per città, categoria e data.</p>
            <div className="mt-4 text-sm text-zinc-700">
              <p className="font-semibold">Parametri:</p>
              <ul className="mt-1 list-inside list-disc space-y-1 text-xs text-zinc-600">
                <li><code>city</code> — Filtro per città (es. <code>Forlì</code>)</li>
                <li><code>category</code> — Filtro per categoria</li>
                <li><code>from</code> / <code>to</code> — Range date (ISO 8601)</li>
                <li><code>limit</code> — Max risultati (default 20, max 100)</li>
                <li><code>offset</code> — Paginazione</li>
              </ul>
            </div>
            <pre className="mt-4 overflow-x-auto rounded-lg bg-zinc-50 p-3 text-xs text-zinc-700">
{`curl -H "X-API-Key: YOUR_KEY" \\
  "${baseUrl}/api/public/events?city=Forlì&category=musica&limit=10"`}
            </pre>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">GET</span>
              <code className="text-sm font-mono">/api/public/venues</code>
            </div>
            <p className="mt-2 text-sm text-zinc-600">Lista luoghi con coordinate e capacità.</p>
            <div className="mt-4 text-sm text-zinc-700">
              <p className="font-semibold">Parametri:</p>
              <ul className="mt-1 list-inside list-disc space-y-1 text-xs text-zinc-600">
                <li><code>city</code> — Filtro per città</li>
                <li><code>limit</code> — Max risultati (default 50, max 200)</li>
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <h3 className="font-semibold text-zinc-950">Autenticazione</h3>
            <p className="mt-2 text-sm text-zinc-600">
              Includi l&apos;header <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs">X-API-Key</code> in ogni richiesta.
              Rate limit: 1000 richieste/ora per API key.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
