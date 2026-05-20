"use client";

import { useEffect, useState, useCallback } from "react";

type Notification = {
  id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications");
      if (!res.ok) return;
      const data = await res.json();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // Silently fail for unauthenticated users
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(fetchNotifications, 0);
    const interval = window.setInterval(fetchNotifications, 30000); // Poll every 30s
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, [fetchNotifications]);

  async function handleMarkAllRead() {
    await fetch("/api/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_all_read" }),
    });
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  if (notifications.length === 0 && unreadCount === 0) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative rounded-full p-2 text-zinc-600 hover:bg-zinc-100"
        aria-label="Notifiche"
      >
        🔔
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-2xl border border-zinc-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
            <h3 className="text-sm font-semibold text-zinc-950">Notifiche</h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs font-semibold text-rose-700 hover:text-rose-800"
              >
                Segna tutto come letto
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-zinc-100">
            {notifications.slice(0, 10).map((n) => (
              <div
                key={n.id}
                className={`px-4 py-3 ${n.read ? "opacity-60" : "bg-rose-50/30"}`}
              >
                <p className="text-sm font-semibold text-zinc-950">{n.title}</p>
                <p className="mt-0.5 text-xs text-zinc-600">{n.body}</p>
                <p className="mt-1 text-[10px] text-zinc-400">
                  {new Date(n.createdAt).toLocaleDateString("it-IT", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            ))}
            {notifications.length === 0 && (
              <div className="px-4 py-8 text-center text-sm text-zinc-500">
                Nessuna notifica
              </div>
            )}
          </div>
          <a
            href="/profile#notifications"
            className="block border-t border-zinc-100 px-4 py-3 text-center text-xs font-semibold text-rose-700 hover:bg-zinc-50"
          >
            Gestisci preferenze notifiche
          </a>
        </div>
      )}
    </div>
  );
}
