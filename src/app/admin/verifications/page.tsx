import { getPendingVerifications, getEventReports } from "@/lib/verification";

export const dynamic = "force-dynamic";

export default async function AdminVerificationsPage() {
  const [verifications, reports] = await Promise.all([
    getPendingVerifications(),
    getEventReports("pending"),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-950">✓ Verifiche e Segnalazioni</h1>
        <p className="text-sm text-zinc-500">Gestisci le richieste di verifica organizzatori e le segnalazioni eventi</p>
      </div>

      {/* Pending verifications */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6">
        <h2 className="font-semibold text-zinc-950">
          Richieste di verifica ({verifications.length})
        </h2>
        {verifications.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">Nessuna richiesta in attesa ✓</p>
        ) : (
          <div className="mt-4 space-y-3">
            {verifications.map((v) => (
              <div key={v.id} className="rounded-xl border border-zinc-100 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-zinc-950">{v.user.name || v.user.email}</p>
                    <p className="text-xs text-zinc-500">
                      Tipo: {v.documentType} · Tier richiesto: {v.tier}
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Inviato: {new Date(v.createdAt).toLocaleDateString("it-IT")}
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                    In attesa
                  </span>
                </div>
                <div className="mt-3 flex gap-2">
                  <form action={`/api/verification`} method="POST">
                    <button
                      type="button"
                      className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                      onClick={() => {
                        fetch("/api/verification", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            action: "review",
                            verificationId: v.id,
                            decision: "approved",
                          }),
                        }).then(() => window.location.reload());
                      }}
                    >
                      Approva
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Event reports */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6">
        <h2 className="font-semibold text-zinc-950">
          Segnalazioni eventi ({reports.length})
        </h2>
        {reports.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">Nessuna segnalazione in attesa ✓</p>
        ) : (
          <div className="mt-4 space-y-3">
            {reports.map((r) => (
              <div key={r.id} className="rounded-xl border border-zinc-100 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-zinc-950">{r.event.title}</p>
                    <p className="text-xs text-zinc-500">
                      Motivo: {r.category} · Segnalato da: {r.user.name || "Anonimo"}
                    </p>
                    {r.reason && (
                      <p className="mt-1 text-xs text-zinc-600">{r.reason}</p>
                    )}
                  </div>
                  <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                    In attesa
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
