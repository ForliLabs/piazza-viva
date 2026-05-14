"use client";

import SegmentError from "@/components/segment-error";

export default function DemandError(props: {
  error: Error & { digest?: string };
  reset: () => void;
  unstable_retry?: () => void;
}) {
  return (
    <SegmentError
      {...props}
      title="Il demand board non è disponibile"
      description="Le richieste della community non sono raggiungibili in questo momento. Riprova più tardi."
      homeHref="/events"
    />
  );
}
