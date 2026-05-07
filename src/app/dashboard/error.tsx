"use client";

import RouteErrorState from "@/components/route-error-state";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorState
      title="La dashboard non è disponibile"
      description="Non siamo riusciti a caricare la panoramica del tuo account."
      digest={error.digest}
      onRetry={reset}
      homeHref="/"
      homeLabel="Torna alla home"
    />
  );
}
