"use client";

import SegmentError from "@/components/segment-error";

export default function EventDetailError(props: {
  error: Error & { digest?: string };
  reset: () => void;
  unstable_retry?: () => void;
}) {
  return (
    <SegmentError
      {...props}
      title="Impossibile aprire questo evento"
      description="C'è stato un problema nel caricamento dei dettagli. Riprova o torna alla lista eventi."
      homeHref="/events"
    />
  );
}
