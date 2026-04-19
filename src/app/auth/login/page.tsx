"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", email, password }),
      });
      const data = (await res.json()) as { error?: string; user?: { id: string } };
      if (!res.ok || !data.user) {
        throw new Error(data.error || "Errore durante il login.");
      }
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore imprevisto.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-8 px-6 py-14">
      <div className="space-y-3 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">Accedi a PiazzaViva</h1>
        <p className="text-sm text-zinc-600">Entra per salvare i tuoi eventi preferiti e partecipare.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-[28px] border border-zinc-200 bg-white p-8 shadow-sm">
        <label className="block space-y-2 text-sm font-medium text-zinc-700">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            placeholder="nome@email.com"
          />
        </label>

        <label className="block space-y-2 text-sm font-medium text-zinc-700">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            placeholder="••••••••"
          />
        </label>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:bg-zinc-400"
        >
          {loading ? "Accesso in corso..." : "Accedi"}
        </button>
      </form>

      <p className="text-center text-sm text-zinc-600">
        Non hai un account?{" "}
        <Link href="/auth/register" className="font-semibold text-rose-700 hover:text-rose-800">
          Registrati
        </Link>
      </p>
    </div>
  );
}
