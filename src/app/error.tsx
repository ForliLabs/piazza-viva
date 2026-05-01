"use client";

import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <div className="text-7xl">😔</div>
      <h2 className="mt-6 text-2xl font-bold text-zinc-950">Qualcosa è andato storto</h2>
      <p className="mt-3 text-sm text-zinc-600">
        Si è verificato un errore nel caricamento di questa pagina.
      </p>
      {error.digest && (
        <p className="mt-2 font-mono text-xs text-zinc-400">Codice: {error.digest}</p>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          onClick={reset}
          className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Riprova
        </button>
        <Link
          href="/"
          className="rounded-full border border-zinc-300 px-6 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
        >
          Torna alla home
        </Link>
      </div>
    </div>
  );
}
