"use client";

import RouteErrorState from "@/components/route-error-state";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="it">
      <body className="min-h-screen bg-[#fffaf5]">
        <RouteErrorState
          title="Errore del server"
          description="Si è verificato un errore imprevisto. Puoi riprovare o tornare alla home per continuare la navigazione."
          digest={error.digest}
          onRetry={reset}
        />
      </body>
    </html>
  );
}
