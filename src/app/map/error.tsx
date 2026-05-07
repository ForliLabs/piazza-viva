"use client";

import RouteErrorState from "@/components/route-error-state";

export default function MapError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorState
      title="La mappa non è disponibile"
      description="Non siamo riusciti a caricare la mappa interattiva. Riprova o passa alla lista eventi."
      digest={error.digest}
      onRetry={reset}
      homeHref="/events"
      homeLabel="Apri la lista eventi"
    />
  );
}
