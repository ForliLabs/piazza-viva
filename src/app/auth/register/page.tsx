"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useMemo, useState } from "react";
import { useToast } from "@/components/toast";
import {
  getPasswordPolicyMessage,
  getPasswordRuleStatuses,
  PASSWORD_MIN_LENGTH,
} from "@/lib/password-policy";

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

  const passwordMessage = getPasswordPolicyMessage(password);
  if (passwordMessage !== "Password valida.") {
    errors.password = passwordMessage;
  }

  return errors;
}

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { success } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  const requestedRole = searchParams.get("role") === "organizer" ? "organizer" : "user";
  const passwordRules = useMemo(() => getPasswordRuleStatuses(password), [password]);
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
        body: JSON.stringify({ action: "register", email, password, name, role: requestedRole }),
      });
      const data = (await response.json()) as { error?: string; user?: { id: string } };
      if (!response.ok || !data.user) {
        throw new Error(data.error || "Errore durante la registrazione.");
      }

      success(
        requestedRole === "organizer"
          ? "Account organizzatore creato! Puoi pubblicare il tuo primo evento."
          : "Account creato! Ora scegli i tuoi interessi.",
      );
      router.push(requestedRole === "organizer" ? "/events/create?welcome=1" : "/profile?welcome=1");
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
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/70">
          {requestedRole === "organizer" ? "Percorso organizzatori" : "Benvenuto"}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">
          {requestedRole === "organizer"
            ? "Crea il tuo account organizzatore PiazzaViva"
            : "Crea il tuo account PiazzaViva"}
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-7 text-white/75">
          {requestedRole === "organizer"
            ? "Registrati per pubblicare eventi, gestire la dashboard organizzatori e iniziare a promuovere la tua venue o associazione."
            : "Registrati per seguire i posti che ami, scegliere interessi, ricevere suggerimenti locali e salvare gli eventi della settimana."}
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {(
            requestedRole === "organizer"
              ? [
                  "1. Crea l'account",
                  "2. Accedi agli strumenti organizer",
                  "3. Pubblica il primo evento",
                ]
              : [
                  "1. Crea l'account",
                  "2. Scegli interessi e bio",
                  "3. Salva i tuoi eventi preferiti",
                ]
          ).map((item) => (
            <div key={item} className="rounded-[24px] border border-white/10 bg-white/10 px-4 py-4 text-sm font-medium text-white/85">
              {item}
            </div>
          ))}
        </div>
      </section>

      <div className="w-full max-w-md flex-1">
        <form onSubmit={handleSubmit} className="space-y-5 rounded-[28px] border border-zinc-200 bg-white p-8 shadow-sm" noValidate>
          <div className="space-y-2 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-950">
              {requestedRole === "organizer" ? "Attiva il profilo organizzatore" : "Crea il tuo profilo"}
            </h2>
            <p className="text-sm text-zinc-600">
              {requestedRole === "organizer"
                ? "Al termine potrai entrare subito nel flusso di pubblicazione del tuo primo evento."
                : "Ti guideremo subito alla personalizzazione del profilo."}
            </p>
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
              autoComplete="name"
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
              autoComplete="email"
              autoCapitalize="none"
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
              minLength={PASSWORD_MIN_LENGTH}
              autoComplete="new-password"
              aria-invalid={!!fieldErrors.password}
              aria-describedby={fieldErrors.password ? "register-password-error" : "register-password-help"}
              className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
              placeholder={`Almeno ${PASSWORD_MIN_LENGTH} caratteri`}
            />
            <p id="register-password-help" className="text-xs text-zinc-500">
              Usa una password robusta per proteggere accessi, eventi salvati e preferenze personali.
            </p>
            <ul className="space-y-1 text-xs text-zinc-500" aria-live="polite">
              {passwordRules.map((rule) => (
                <li
                  key={rule.id}
                  className={rule.met ? "font-medium text-emerald-700" : undefined}
                >
                  {rule.met ? "✓" : "•"} {rule.label}
                </li>
              ))}
            </ul>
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
            {loading
              ? "Registrazione..."
              : requestedRole === "organizer"
                ? "Crea account organizzatore"
                : "Crea account"}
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
