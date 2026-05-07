"use client";

import RouteErrorState from "@/components/route-error-state";

export default function EventsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorState
      title="Impossibile caricare gli eventi"
      description="La lista eventi non è disponibile in questo momento. Riprova tra qualche istante."
      digest={error.digest}
      onRetry={reset}
      homeHref="/events"
      homeLabel="Torna a /events"
    />
  );
}
