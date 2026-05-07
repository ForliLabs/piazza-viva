"use client";

import RouteErrorState from "@/components/route-error-state";

export default function EventDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorState
      title="Impossibile aprire questo evento"
      description="C'è stato un problema nel caricamento dei dettagli. Riprova o torna alla lista eventi."
      digest={error.digest}
      onRetry={reset}
      homeHref="/events"
      homeLabel="Torna agli eventi"
    />
  );
}
