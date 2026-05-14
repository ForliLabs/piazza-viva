"use client";

import SegmentError from "@/components/segment-error";

export default function ProfileError(props: {
  error: Error & { digest?: string };
  reset: () => void;
  unstable_retry?: () => void;
}) {
  return (
    <SegmentError
      {...props}
      title="Il profilo non è disponibile"
      description="Non siamo riusciti a caricare il tuo profilo. Riprova per continuare a personalizzare l'esperienza."
      homeHref="/"
    />
  );
}
