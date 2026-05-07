"use client";

import RouteErrorState from "@/components/route-error-state";

export default function FeedError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorState
      title="Il feed locale è momentaneamente indisponibile"
      description="Non siamo riusciti a recuperare gli ultimi aggiornamenti della tua città."
      digest={error.digest}
      onRetry={reset}
      homeHref="/events"
      homeLabel="Esplora gli eventi"
    />
  );
}
