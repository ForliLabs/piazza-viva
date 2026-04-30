"use client";

import { useState, useEffect } from "react";

export default function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(false);
  const [syncQueueSize, setSyncQueueSize] = useState(0);

  useEffect(() => {
    function handleOnline() {
      setIsOffline(false);
      processSyncQueue();
    }
    function handleOffline() {
      setIsOffline(true);
    }

    setIsOffline(!navigator.onLine);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Listen for offline queue messages from service worker
    navigator.serviceWorker?.addEventListener("message", (event) => {
      if (event.data?.type === "QUEUE_OFFLINE_ACTION") {
        const queue = getQueue();
        queue.push(event.data.payload);
        localStorage.setItem("pv-sync-queue", JSON.stringify(queue));
        setSyncQueueSize(queue.length);
      }
      if (event.data?.type === "PROCESS_SYNC_QUEUE") {
        processSyncQueue();
      }
    });

    // Check for pending items on mount
    setSyncQueueSize(getQueue().length);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  function getQueue(): Array<{ id: string; url: string; method: string; body: string; timestamp: number }> {
    try {
      return JSON.parse(localStorage.getItem("pv-sync-queue") || "[]");
    } catch {
      return [];
    }
  }

  async function processSyncQueue() {
    const queue = getQueue();
    if (queue.length === 0) return;

    const remaining = [];
    for (const item of queue) {
      try {
        await fetch(item.url, {
          method: item.method,
          headers: { "Content-Type": "application/json" },
          body: item.body,
        });
      } catch {
        remaining.push(item);
      }
    }
    localStorage.setItem("pv-sync-queue", JSON.stringify(remaining));
    setSyncQueueSize(remaining.length);
  }

  if (!isOffline && syncQueueSize === 0) return null;

  return (
    <div
      className={`fixed bottom-20 left-4 right-4 z-40 rounded-2xl px-4 py-3 text-center text-sm font-medium shadow-lg md:bottom-4 md:left-auto md:right-4 md:w-auto ${
        isOffline
          ? "bg-amber-500 text-white"
          : "bg-emerald-500 text-white"
      }`}
      role="status"
      aria-live="polite"
    >
      {isOffline ? (
        <>
          📡 Sei offline — mostrando dati salvati
          {syncQueueSize > 0 && (
            <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs">
              {syncQueueSize} azioni in coda
            </span>
          )}
        </>
      ) : (
        <>✓ Sincronizzazione completata</>
      )}
    </div>
  );
}
