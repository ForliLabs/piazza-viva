"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type AdminUserActionsProps = {
  userId: string;
  currentRole: string;
};

export default function AdminUserActions({ userId, currentRole }: AdminUserActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function updateRole(newRole: string) {
    if (loading) return;
    setLoading(true);
    try {
      await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "updateRole", userId, role: newRole }),
      });
      router.refresh();
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }

  return (
    <select
      value={currentRole}
      onChange={(e) => updateRole(e.target.value)}
      disabled={loading}
      className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-medium text-zinc-700 outline-none focus:border-rose-400"
    >
      <option value="user">Utente</option>
      <option value="organizer">Organizzatore</option>
      <option value="admin">Admin</option>
    </select>
  );
}
