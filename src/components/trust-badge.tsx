import { TIER_BADGES, type VerificationTier } from "@/lib/verification";

type TrustBadgeProps = {
  tier: VerificationTier;
  size?: "sm" | "md";
};

export default function TrustBadge({ tier, size = "sm" }: TrustBadgeProps) {
  if (tier === "unverified") return null;

  const badge = TIER_BADGES[tier];
  const label =
    tier === "verified"
      ? "Verificato"
      : tier === "municipal_partner"
        ? "Partner Comunale"
        : "Partner Premium";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-semibold ${badge.className} ${
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm"
      }`}
      title={label}
      aria-label={label}
    >
      <span aria-hidden="true">{badge.icon}</span>
      {size === "md" && label}
    </span>
  );
}
