"use client";

import RouteErrorState from "@/components/route-error-state";

export default function DemandError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorState
      title="Il demand board non è disponibile"
      description="Le richieste della community non sono raggiungibili in questo momento. Riprova più tardi."
      digest={error.digest}
      onRetry={reset}
      homeHref="/events"
      homeLabel="Esplora gli eventi"
    />
  );
}
