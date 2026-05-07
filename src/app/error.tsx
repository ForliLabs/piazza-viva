"use client";

import RouteErrorState from "@/components/route-error-state";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorState
      title="Qualcosa è andato storto"
      description="Si è verificato un errore nel caricamento di questa pagina. Puoi riprovare o tornare alla home."
      digest={error.digest}
      onRetry={reset}
    />
  );
}
