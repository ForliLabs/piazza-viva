"use client";

import { useEffect } from "react";

import RouteErrorState from "@/components/route-error-state";

type SegmentErrorProps = {
  error: Error & { digest?: string };
  reset?: () => void;
  unstable_retry?: () => void;
  title: string;
  description: string;
  homeHref?: string;
};

export default function SegmentError({
  error,
  reset,
  unstable_retry,
  title,
  description,
  homeHref,
}: SegmentErrorProps) {
  useEffect(() => {
    console.error(`[SegmentError] ${title}`, error);
  }, [error, title]);

  return (
    <RouteErrorState
      title={title}
      description={description}
      digest={error.digest}
      homeHref={homeHref}
      onRetry={unstable_retry ?? reset}
    />
  );
}
