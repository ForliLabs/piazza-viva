"use client";

import SegmentError from "@/components/segment-error";

export default function DashboardError(props: {
  error: Error & { digest?: string };
  reset: () => void;
  unstable_retry?: () => void;
}) {
  return (
    <SegmentError
      {...props}
      title="La dashboard non è disponibile"
      description="Non siamo riusciti a caricare la panoramica del tuo account."
      homeHref="/"
    />
  );
}
