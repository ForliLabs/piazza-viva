"use client";

import SegmentError from "@/components/segment-error";

export default function EventsError(props: {
  error: Error & { digest?: string };
  reset: () => void;
  unstable_retry?: () => void;
}) {
  return (
    <SegmentError
      {...props}
      title="Impossibile caricare gli eventi"
      description="La lista eventi non è disponibile in questo momento. Riprova tra qualche istante."
      homeHref="/events"
    />
  );
}
