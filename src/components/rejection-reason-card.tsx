import Link from "next/link";
import { getEventRejectionCategoryLabel } from "@/lib/moderation";

type RejectionReasonCardProps = {
  category?: string | null;
  reason?: string | null;
  compact?: boolean;
  actionHref?: string;
  actionLabel?: string;
};

export default function RejectionReasonCard({
  category,
  reason,
  compact = false,
  actionHref,
  actionLabel,
}: RejectionReasonCardProps) {
  if (!category && !reason) {
    return null;
  }

  const title = getEventRejectionCategoryLabel(category);

  return (
    <div className={`rounded-2xl border border-red-200 bg-red-50/80 text-red-900 ${compact ? "px-4 py-3" : "px-5 py-4"}`}>
      <p className={`font-semibold ${compact ? "text-sm" : "text-base"}`}>Revisione richiesta · {title}</p>
      <p className={`mt-1 ${compact ? "text-xs text-red-800" : "text-sm text-red-800"}`}>
        {reason || "Aggiorna le informazioni evidenziate prima di richiedere una nuova pubblicazione."}
      </p>
      {actionHref && actionLabel ? (
        <Link href={actionHref} className="mt-3 inline-flex text-xs font-semibold text-red-800 underline underline-offset-2">
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
