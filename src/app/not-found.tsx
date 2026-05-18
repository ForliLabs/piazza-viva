import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <div className="text-8xl">🏛️</div>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-zinc-950">Pagina non trovata</h1>
      <p className="mt-3 text-base text-zinc-600">
        La pagina che stai cercando non esiste o è stata spostata.
        Forse l&apos;evento è terminato?
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/events"
          className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          Scopri gli eventi
        </Link>
        <Link
          href="/"
          className="rounded-full border border-zinc-300 px-6 py-3 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
        >
          Torna alla home
        </Link>
        <Link
          href="/map"
          className="rounded-full border border-zinc-300 px-6 py-3 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
        >
          Esplora la mappa
        </Link>
      </div>
    </div>
  );
}
