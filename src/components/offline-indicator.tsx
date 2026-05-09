"use client";

import { useCallback, useEffect, useState } from "react";

type QueueItem = {
  id: string;
  url: string;
  method: string;
  body: string;
  timestamp: number;
};

function readQueue(): QueueItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    return JSON.parse(localStorage.getItem("pv-sync-queue") || "[]") as QueueItem[];
  } catch {
    return [];
  }
}

export default function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== "undefined" ? !navigator.onLine : false,
  );
  const [syncQueueSize, setSyncQueueSize] = useState(
    typeof window !== "undefined" ? readQueue().length : 0,
  );

  const processSyncQueue = useCallback(async () => {
    const queue = readQueue();
    if (queue.length === 0) {
      return;
    }

    const remaining: QueueItem[] = [];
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
  }, []);

  useEffect(() => {
    function handleOnline() {
      setIsOffline(false);
      void processSyncQueue();
    }

    function handleOffline() {
      setIsOffline(true);
    }

    function handleMessage(event: MessageEvent) {
      if (event.data?.type === "QUEUE_OFFLINE_ACTION") {
        const queue = readQueue();
        queue.push(event.data.payload);
        localStorage.setItem("pv-sync-queue", JSON.stringify(queue));
        setSyncQueueSize(queue.length);
      }

      if (event.data?.type === "PROCESS_SYNC_QUEUE") {
        void processSyncQueue();
      }
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    navigator.serviceWorker?.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      navigator.serviceWorker?.removeEventListener("message", handleMessage);
    };
  }, [processSyncQueue]);

  if (!isOffline && syncQueueSize === 0) {
    return null;
  }

  return (
    <div
      className={`fixed bottom-24 left-4 right-4 z-40 rounded-2xl px-4 py-3 text-center text-sm font-medium shadow-lg md:bottom-4 md:left-auto md:right-4 md:w-auto ${
        isOffline ? "bg-amber-500 text-white" : "bg-emerald-500 text-white"
      }`}
      role="status"
      aria-live="polite"
    >
      {isOffline ? (
        <>
          📡 Sei offline — mostrando dati salvati
          {syncQueueSize > 0 ? (
            <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs">
              {syncQueueSize} azioni in coda
            </span>
          ) : null}
        </>
      ) : (
        <>✓ Sincronizzazione completata</>
      )}
    </div>
  );
}
