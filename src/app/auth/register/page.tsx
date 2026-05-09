"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useMemo, useState } from "react";
import { useToast } from "@/components/toast";

type FieldErrors = {
  name?: string;
  email?: string;
  password?: string;
};

function validate(name: string, email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};

  if (name.trim().length < 2) {
    errors.name = "Inserisci un nome di almeno 2 caratteri.";
  }

  if (!email.trim() || !email.includes("@")) {
    errors.email = "Inserisci un indirizzo email valido.";
  }

  if (password.length < 6) {
    errors.password = "La password deve avere almeno 6 caratteri.";
  }

  return errors;
}

export default function RegisterPage() {
  const router = useRouter();
  const { success } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  const isValid = useMemo(
    () => Object.keys(validate(name, email, password)).length === 0,
    [email, name, password],
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = validate(name, email, password);
    setFieldErrors(nextErrors);
    setError(null);

    if (Object.keys(nextErrors).length > 0) {
      setError("Controlla i campi evidenziati prima di continuare.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "register", email, password, name }),
      });
      const data = (await response.json()) as { error?: string; user?: { id: string } };
      if (!response.ok || !data.user) {
        throw new Error(data.error || "Errore durante la registrazione.");
      }

      success("Account creato! Ora scegli i tuoi interessi.");
      router.push("/profile?welcome=1");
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
      <section className="flex-1 rounded-[32px] bg-zinc-950 px-8 py-10 text-white shadow-xl">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/70">Benvenuto</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Crea il tuo account PiazzaViva</h1>
        <p className="mt-4 max-w-xl text-sm leading-7 text-white/75">
          Registrati per seguire i posti che ami, scegliere interessi, ricevere suggerimenti locali e salvare gli eventi della settimana.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            "1. Crea l'account",
            "2. Scegli interessi e bio",
            "3. Salva i tuoi eventi preferiti",
          ].map((item) => (
            <div key={item} className="rounded-[24px] border border-white/10 bg-white/10 px-4 py-4 text-sm font-medium text-white/85">
              {item}
            </div>
          ))}
        </div>
      </section>

      <div className="w-full max-w-md flex-1">
        <form onSubmit={handleSubmit} className="space-y-5 rounded-[28px] border border-zinc-200 bg-white p-8 shadow-sm" noValidate>
          <div className="space-y-2 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-950">Crea il tuo profilo</h2>
            <p className="text-sm text-zinc-600">Ti guideremo subito alla personalizzazione del profilo.</p>
          </div>

          <label className="block space-y-2 text-sm font-medium text-zinc-700" htmlFor="register-name">
            <span>Nome</span>
            <input
              id="register-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setFieldErrors((current) => ({ ...current, name: undefined }));
              }}
              required
              minLength={2}
              aria-invalid={!!fieldErrors.name}
              aria-describedby={fieldErrors.name ? "register-name-error" : undefined}
              className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
              placeholder="Il tuo nome"
            />
            {fieldErrors.name ? (
              <p id="register-name-error" className="text-sm text-red-600">
                {fieldErrors.name}
              </p>
            ) : null}
          </label>

          <label className="block space-y-2 text-sm font-medium text-zinc-700" htmlFor="register-email">
            <span>Email</span>
            <input
              id="register-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setFieldErrors((current) => ({ ...current, email: undefined }));
              }}
              required
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? "register-email-error" : undefined}
              className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
              placeholder="nome@email.com"
            />
            {fieldErrors.email ? (
              <p id="register-email-error" className="text-sm text-red-600">
                {fieldErrors.email}
              </p>
            ) : null}
          </label>

          <label className="block space-y-2 text-sm font-medium text-zinc-700" htmlFor="register-password">
            <span>Password</span>
            <input
              id="register-password"
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setFieldErrors((current) => ({ ...current, password: undefined }));
              }}
              required
              minLength={6}
              aria-invalid={!!fieldErrors.password}
              aria-describedby={fieldErrors.password ? "register-password-error" : "register-password-help"}
              className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
              placeholder="Minimo 6 caratteri"
            />
            <p id="register-password-help" className="text-xs text-zinc-500">
              Ti servirà per accedere, salvare eventi e ricevere suggerimenti su misura.
            </p>
            {fieldErrors.password ? (
              <p id="register-password-error" className="text-sm text-red-600">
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
            {loading ? "Registrazione..." : "Crea account"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-zinc-600">
          Hai già un account?{" "}
          <Link href="/auth/login" className="font-semibold text-rose-700 hover:text-rose-800">
            Accedi
          </Link>
        </p>
      </div>
    </div>
  );
}
