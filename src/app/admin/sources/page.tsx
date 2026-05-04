import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminSourcesPage() {
  const [sources, signals] = await Promise.all([
    prisma.scrapedSource.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.socialSignal.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { event: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">Sorgenti scraper</h1>
        <p className="mt-1 text-sm text-zinc-600">{sources.length} sorgenti configurate</p>
      </div>

      {sources.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-8 py-14 text-center">
          <p className="text-3xl">🔗</p>
          <h2 className="mt-4 text-xl font-semibold text-zinc-950">Nessuna sorgente</h2>
          <p className="mt-2 text-sm text-zinc-600">
            Configura sorgenti RSS, web o Facebook per importare eventi automaticamente.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50">
                <th className="px-6 py-3 text-left font-semibold text-zinc-700">Nome</th>
                <th className="px-6 py-3 text-left font-semibold text-zinc-700">Tipo</th>
                <th className="px-6 py-3 text-left font-semibold text-zinc-700">URL</th>
                <th className="px-6 py-3 text-left font-semibold text-zinc-700">Stato</th>
                <th className="px-6 py-3 text-left font-semibold text-zinc-700">Ultimo scrape</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((source) => (
                <tr key={source.id} className="border-b border-zinc-100 last:border-0">
                  <td className="px-6 py-4 font-semibold text-zinc-950">{source.name}</td>
                  <td className="px-6 py-4">
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-600">
                      {source.type}
                    </span>
                  </td>
                  <td className="max-w-xs truncate px-6 py-4 text-xs text-zinc-500">{source.url}</td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      source.enabled ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-500"
                    }`}>
                      {source.enabled ? "Attivo" : "Disattivato"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-zinc-500">
                    {source.lastScraped
                      ? new Date(source.lastScraped).toLocaleDateString("it-IT")
                      : "Mai"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-950">Segnali social</h2>
        <p className="mt-1 text-sm text-zinc-600">{signals.length} segnali recenti da Telegram, Instagram e community feed</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50">
              <th className="px-6 py-3 text-left font-semibold text-zinc-700">Piattaforma</th>
              <th className="px-6 py-3 text-left font-semibold text-zinc-700">Segnale</th>
              <th className="px-6 py-3 text-left font-semibold text-zinc-700">Confidence</th>
              <th className="px-6 py-3 text-left font-semibold text-zinc-700">Stato</th>
            </tr>
          </thead>
          <tbody>
            {signals.map((signal) => (
              <tr key={signal.id} className="border-b border-zinc-100 last:border-0">
                <td className="px-6 py-4 font-semibold text-zinc-950">{signal.platform}</td>
                <td className="max-w-md px-6 py-4 text-xs text-zinc-500">{signal.signalText.slice(0, 120)}</td>
                <td className="px-6 py-4 text-xs text-zinc-500">{signal.confidence ? `${Math.round(signal.confidence * 100)}%` : "n/d"}</td>
                <td className="px-6 py-4 text-xs text-zinc-500">{signal.status}{signal.event ? ` → ${signal.event.title}` : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
