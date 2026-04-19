import CreateEventForm from "@/components/create-event-form";

export default function CreateEventPage() {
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

      <CreateEventForm />
    </div>
  );
}
