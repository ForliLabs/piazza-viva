"use client";

import SegmentError from "@/components/segment-error";

export default function MapError(props: {
  error: Error & { digest?: string };
  reset: () => void;
  unstable_retry?: () => void;
}) {
  return (
    <SegmentError
      {...props}
      title="La mappa non è disponibile"
      description="Non siamo riusciti a caricare la mappa interattiva. Riprova o passa alla lista eventi."
      homeHref="/events"
    />
  );
}
