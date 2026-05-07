import Link from "next/link";

type RouteErrorStateProps = {
  title?: string;
  description?: string;
  homeHref?: string;
  homeLabel?: string;
  retryLabel?: string;
  digest?: string;
  onRetry?: () => void;
};

export default function RouteErrorState({
  title = "Qualcosa è andato storto",
  description = "Si è verificato un errore imprevisto durante il caricamento di questa sezione.",
  homeHref = "/",
  homeLabel = "Torna alla home",
  retryLabel = "Riprova",
  digest,
  onRetry,
}: RouteErrorStateProps) {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-2xl flex-col items-center justify-center px-6 py-14 text-center">
      <div
        className="flex h-20 w-20 items-center justify-center rounded-full bg-rose-50 text-4xl text-rose-700"
        aria-hidden="true"
      >
        ⚠️
      </div>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-zinc-950">{title}</h1>
      <p className="mt-3 max-w-xl text-sm leading-7 text-zinc-600">{description}</p>
      {digest ? <p className="mt-3 font-mono text-xs text-zinc-400">Codice: {digest}</p> : null}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            {retryLabel}
          </button>
        ) : null}
        <Link
          href={homeHref}
          className="rounded-full border border-zinc-300 bg-white px-6 py-3 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
        >
          {homeLabel}
        </Link>
      </div>
    </div>
  );
}
