"use client";

import SegmentError from "@/components/segment-error";

export default function FeedError(props: {
  error: Error & { digest?: string };
  reset: () => void;
  unstable_retry?: () => void;
}) {
  return (
    <SegmentError
      {...props}
      title="Il feed locale è momentaneamente indisponibile"
      description="Non siamo riusciti a recuperare gli ultimi aggiornamenti della tua città."
      homeHref="/events"
    />
  );
}
