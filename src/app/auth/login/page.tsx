"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useMemo, useState } from "react";
import { useToast } from "@/components/toast";

type FieldErrors = {
  email?: string;
  password?: string;
};

function validate(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};

  if (!email.trim() || !email.includes("@")) {
    errors.email = "Inserisci l'email usata in fase di registrazione.";
  }

  if (!password) {
    errors.password = "Inserisci la password del tuo account.";
  }

  return errors;
}

export default function LoginPage() {
  const router = useRouter();
  const { success } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  const isValid = useMemo(
    () => Object.keys(validate(email, password)).length === 0,
    [email, password],
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = validate(email, password);
    setFieldErrors(nextErrors);
    setError(null);

    if (Object.keys(nextErrors).length > 0) {
      setError("Controlla email e password prima di continuare.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", email, password }),
      });
      const data = (await response.json()) as { error?: string; user?: { id: string } };
      if (!response.ok || !data.user) {
        throw new Error(data.error || "Errore durante il login.");
      }

      success("Bentornato su PiazzaViva!");
      router.push("/");
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error ? submissionError.message : "Errore imprevisto.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-14 lg:flex-row lg:items-start lg:px-8">
      <section className="flex-1 rounded-[32px] bg-white px-8 py-10 shadow-sm ring-1 ring-zinc-200">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">Accesso rapido</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950">Accedi a PiazzaViva</h1>
        <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-600">
          Entra per ritrovare interessi, eventi salvati, partecipazioni e suggerimenti personalizzati sulla tua città.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            "Salva eventi e follow",
            "Rivedi le tue partecipazioni",
            "Ricevi suggerimenti locali",
          ].map((item) => (
            <div key={item} className="rounded-[24px] bg-zinc-50 px-4 py-4 text-sm font-medium text-zinc-700">
              {item}
            </div>
          ))}
        </div>
      </section>

      <div className="w-full max-w-md flex-1">
        <form onSubmit={handleSubmit} className="space-y-5 rounded-[28px] border border-zinc-200 bg-white p-8 shadow-sm" noValidate>
          <div className="space-y-2 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-950">Bentornato</h2>
            <p className="text-sm text-zinc-600">Accedi per continuare da dove avevi lasciato.</p>
          </div>

          <label className="block space-y-2 text-sm font-medium text-zinc-700" htmlFor="login-email">
            <span>Email</span>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setFieldErrors((current) => ({ ...current, email: undefined }));
              }}
              required
              autoComplete="email"
              autoCapitalize="none"
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
              className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
              placeholder="nome@email.com"
            />
            {fieldErrors.email ? (
              <p id="login-email-error" className="text-sm text-red-600">
                {fieldErrors.email}
              </p>
            ) : null}
          </label>

          <label className="block space-y-2 text-sm font-medium text-zinc-700" htmlFor="login-password">
            <span>Password</span>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setFieldErrors((current) => ({ ...current, password: undefined }));
              }}
              required
              autoComplete="current-password"
              aria-invalid={!!fieldErrors.password}
              aria-describedby={fieldErrors.password ? "login-password-error" : "login-password-help"}
              className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
              placeholder="••••••••"
            />
            <p id="login-password-help" className="text-xs text-zinc-500">
              Usa la password scelta durante la registrazione.
            </p>
            {fieldErrors.password ? (
              <p id="login-password-error" className="text-sm text-red-600">
                {fieldErrors.password}
              </p>
            ) : null}
          </label>

          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading || !isValid}
            className="w-full rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
          >
            {loading ? "Accesso in corso..." : "Accedi"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-zinc-600">
          Non hai un account?{" "}
          <Link href="/auth/register" className="font-semibold text-rose-700 hover:text-rose-800">
            Registrati
          </Link>
        </p>
      </div>
    </div>
  );
}
