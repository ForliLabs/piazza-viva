"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type UserMenuProps = {
  user: { name: string | null; email: string; role: string } | null;
};

export default function UserMenu({ user }: UserMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  if (!user) {
    return (
      <Link
        href="/auth/login"
        className="rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
      >
        Accedi
      </Link>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-700 text-sm font-bold text-white transition hover:bg-rose-800"
      >
        {(user.name || user.email)[0].toUpperCase()}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-zinc-200 bg-white p-2 shadow-lg">
            <div className="border-b border-zinc-100 px-3 py-2">
              <p className="text-sm font-semibold text-zinc-950">{user.name || "Utente"}</p>
              <p className="text-xs text-zinc-500">{user.email}</p>
            </div>
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="mt-1 block rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50"
            >
              Profilo
            </Link>
            <Link
              href="/feed"
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50"
            >
              Feed locale
            </Link>
            <Link
              href="/demand"
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50"
            >
              Demand board
            </Link>
            {(user.role === "organizer" || user.role === "admin") && (
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50"
              >
                Dashboard
              </Link>
            )}
            {user.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm text-purple-700 hover:bg-purple-50"
              >
                🛡️ Admin
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="mt-1 w-full rounded-xl px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
            >
              Esci
            </button>
          </div>
        </>
      )}
    </div>
  );
}
