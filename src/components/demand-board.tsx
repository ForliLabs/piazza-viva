"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type DemandRequest = {
  id: string;
  category: string;
  title: string;
  description: string | null;
  upvotes: number;
  pledgeTarget: number | null;
  pledgeCurrent: number;
  pledgeDeadline: string | Date | null;
  user: { name: string | null };
  pledgeCount: number;
  pledgeProgress: number;
};

export default function DemandBoard({ requests }: { requests: DemandRequest[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("musica");
  const [description, setDescription] = useState("");
  const [pledgeTarget, setPledgeTarget] = useState("");
  const [pledgeAmount, setPledgeAmount] = useState<Record<string, string>>({});
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleCreate() {
    setLoadingId("create");
    setMessage(null);
    try {
      const response = await fetch("/api/demand/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          title,
          description,
          pledgeTarget: pledgeTarget ? Number(pledgeTarget) : undefined,
        }),
      });
      if (response.status === 401) {
        router.push("/auth/login");
        return;
      }
      if (!response.ok) throw new Error("Richiesta non salvata.");
      setTitle("");
      setDescription("");
      setPledgeTarget("");
      setMessage("Richiesta pubblicata.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Richiesta non salvata.");
    } finally {
      setLoadingId(null);
    }
  }

  async function handleUpvote(requestId: string) {
    setLoadingId(`upvote:${requestId}`);
    await fetch("/api/demand/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "upvote", requestId }),
    });
    setLoadingId(null);
    router.refresh();
  }

  async function handlePledge(requestId: string) {
    setLoadingId(`pledge:${requestId}`);
    setMessage(null);
    try {
      const response = await fetch("/api/demand/pledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, amount: Number(pledgeAmount[requestId] || 0) }),
      });
      if (response.status === 401) {
        router.push("/auth/login");
        return;
      }
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Pledge non salvato.");
      setMessage("Pledge registrato e tenuto in attesa.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Pledge non salvato.");
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="space-y-8">
      <section className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-700">Demand-backed events</p>
        <h2 className="mt-2 text-2xl font-semibold text-zinc-950">Proponi un evento che il mercato può finanziare</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Es. Secret concert di cantautorato romagnolo" className="rounded-2xl border border-zinc-300 px-4 py-3" />
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-2xl border border-zinc-300 px-4 py-3">
            <option value="musica">Musica</option>
            <option value="cultura">Cultura</option>
            <option value="cibo">Cibo</option>
            <option value="social">Socialità</option>
            <option value="tradizione">Tradizione</option>
          </select>
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Racconta il format, il luogo ideale e perché la città lo aspetta." rows={4} className="rounded-3xl border border-zinc-300 px-4 py-3 md:col-span-2" />
          <input value={pledgeTarget} onChange={(event) => setPledgeTarget(event.target.value)} type="number" min="0" step="1" placeholder="Target minimo in €" className="rounded-2xl border border-zinc-300 px-4 py-3" />
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button type="button" onClick={handleCreate} disabled={loadingId === "create"} className="rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 disabled:bg-zinc-400">
            {loadingId === "create" ? "Salvataggio..." : "Pubblica richiesta"}
          </button>
          {message && <p className="text-sm text-zinc-600">{message}</p>}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        {requests.map((request) => (
          <article key={request.id} className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">{request.category}</p>
                <h3 className="mt-2 text-xl font-semibold text-zinc-950">{request.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-600">{request.description || "Domanda civica raccolta dalla community di PiazzaViva."}</p>
                <p className="mt-2 text-xs text-zinc-500">Lanciata da {request.user.name || "Community"}</p>
              </div>
              <button type="button" onClick={() => handleUpvote(request.id)} disabled={loadingId === `upvote:${request.id}`} className="rounded-full border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50">
                ↑ {request.upvotes}
              </button>
            </div>

            <div className="mt-5 rounded-3xl bg-zinc-50 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-zinc-700">Pledge raccolti</span>
                <span className="font-semibold text-zinc-950">€{request.pledgeCurrent.toFixed(0)}{request.pledgeTarget ? ` / €${request.pledgeTarget.toFixed(0)}` : ""}</span>
              </div>
              <div className="mt-3 h-2 rounded-full bg-zinc-200">
                <div className="h-2 rounded-full bg-rose-600" style={{ width: `${request.pledgeProgress}%` }} />
              </div>
              <p className="mt-2 text-xs text-zinc-500">{request.pledgeCount} pledge registrati{request.pledgeDeadline ? ` · scadenza ${new Date(request.pledgeDeadline).toLocaleDateString("it-IT")}` : ""}</p>
            </div>

            <div className="mt-4 flex gap-3">
              <input
                value={pledgeAmount[request.id] || ""}
                onChange={(event) => setPledgeAmount((current) => ({ ...current, [request.id]: event.target.value }))}
                type="number"
                min="1"
                step="1"
                placeholder="€ 25"
                className="w-32 rounded-2xl border border-zinc-300 px-4 py-2.5"
              />
              <button type="button" onClick={() => handlePledge(request.id)} disabled={loadingId === `pledge:${request.id}`} className="rounded-full bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:bg-rose-300">
                {loadingId === `pledge:${request.id}` ? "Invio..." : "Pledge"}
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
