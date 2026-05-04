"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FollowTargetType } from "@/lib/social";

type FollowButtonProps = {
  targetType: FollowTargetType;
  targetId: string;
  initialFollowing?: boolean;
  compact?: boolean;
};

export default function FollowButton({
  targetType,
  targetId,
  initialFollowing = false,
  compact = false,
}: FollowButtonProps) {
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    if (loading) return;
    setLoading(true);

    try {
      const response = await fetch("/api/social/follow", {
        method: following ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId }),
      });

      if (response.status === 401) {
        router.push("/auth/login");
        return;
      }

      if (!response.ok) throw new Error("Non è stato possibile aggiornare il follow.");
      setFollowing((current) => !current);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${following
        ? "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
        : "bg-zinc-950 text-white hover:bg-zinc-800"
      } ${compact ? "px-3 py-1.5 text-xs" : ""}`}
    >
      {loading ? "..." : following ? "Segui già" : "Segui"}
    </button>
  );
}
