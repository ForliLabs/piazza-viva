import Link from "next/link";
import CreateEventForm from "@/components/create-event-form";
import { getCurrentUser } from "@/lib/auth";

export default async function CreateEventPage() {
  const user = await getCurrentUser();
  const canPublish = user && (user.role === "organizer" || user.role === "admin");

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10 lg:px-8 lg:py-14">
      <section className="space-y-4 rounded-[36px] bg-white px-8 py-10 shadow-sm ring-1 ring-zinc-200 lg:px-10">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
          Pubblica con PiazzaViva
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-950">
          Crea un nuovo evento per la community di Forlì
        </h1>
        <p className="max-w-3xl text-base leading-7 text-zinc-600">
          Inserisci i dettagli essenziali, racconta perché vale la pena partecipare e pubblica il tuo appuntamento in pochi minuti.
        </p>
      </section>

      {canPublish ? (
        <CreateEventForm />
      ) : (
        <section className="rounded-[32px] border border-zinc-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-700">
            Accesso organizzatori
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-zinc-950">
            Per pubblicare un evento serve un account organizzatore.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-600">
            Accedi con un profilo organizzatore oppure attiva il tuo account dedicato per gestire moderazione, dashboard e biglietteria senza perdere la proprietà dell&apos;evento.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href={user ? "/organizers/join" : "/auth/login"} className="rounded-full bg-zinc-950 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-zinc-800">
              {user ? "Attiva profilo organizzatore" : "Accedi"}
            </Link>
            {!user ? (
              <Link href="/auth/register?role=organizer" className="rounded-full border border-zinc-200 px-6 py-3 text-center text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50">
                Registrati come organizzatore
              </Link>
            ) : null}
          </div>
        </section>
      )}
    </div>
  );
}
