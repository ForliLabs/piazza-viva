"use client";

import RouteErrorState from "@/components/route-error-state";

export default function ProfileError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorState
      title="Il profilo non è disponibile"
      description="Non siamo riusciti a caricare il tuo profilo. Riprova per continuare a personalizzare l'esperienza."
      digest={error.digest}
      onRetry={reset}
      homeHref="/"
      homeLabel="Torna alla home"
    />
  );
}
