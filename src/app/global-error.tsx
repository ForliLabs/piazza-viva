"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="it">
      <body className="flex min-h-screen items-center justify-center bg-[#fffaf5] p-6">
        <div className="max-w-xl text-center">
          <div className="text-8xl">⚡</div>
          <h1 className="mt-6 text-3xl font-bold text-zinc-950">Errore del server</h1>
          <p className="mt-3 text-base text-zinc-600">
            Si è verificato un errore imprevisto. Il nostro team è stato avvisato.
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
            <a
              href="/"
              className="rounded-full border border-zinc-300 px-6 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Torna alla home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
