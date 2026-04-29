"use client";

import { useState, useEffect } from "react";

type WaitlistButtonProps = {
  eventId: string;
  isSoldOut: boolean;
};

export default function WaitlistButton({ eventId, isSoldOut }: WaitlistButtonProps) {
  const [position, setPosition] = useState<number | null>(null);
  const [depth, setDepth] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSoldOut) return;
    fetch(`/api/waitlist?eventId=${eventId}`)
      .then((r) => r.json())
      .then((data) => {
        setPosition(data.position);
        setDepth(data.depth);
      });
  }, [eventId, isSoldOut]);

  if (!isSoldOut) return null;

  async function handleJoin() {
    setLoading(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId }),
      });
      const data = await res.json();
      if (res.ok) {
        setPosition(data.position);
        setDepth((d) => d + 1);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleLeave() {
    setLoading(true);
    try {
      await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, action: "leave" }),
      });
      setPosition(null);
      setDepth((d) => Math.max(0, d - 1));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
      <p className="text-sm font-semibold text-amber-800">⏳ Evento esaurito</p>
      {depth > 0 && (
        <p className="mt-1 text-xs text-amber-600">{depth} persone in lista d&apos;attesa</p>
      )}

      {position ? (
        <div className="mt-3">
          <p className="text-sm text-amber-700">
            Sei in posizione <strong>#{position}</strong> nella lista d&apos;attesa
          </p>
          <button
            type="button"
            onClick={handleLeave}
            disabled={loading}
            className="mt-2 rounded-full border border-amber-300 px-4 py-1.5 text-xs font-medium text-amber-700 transition hover:bg-amber-100 disabled:opacity-50"
          >
            Lascia la lista d&apos;attesa
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleJoin}
          disabled={loading}
          className="mt-3 w-full rounded-full bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
        >
          {loading ? "..." : "Iscriviti alla lista d'attesa"}
        </button>
      )}
    </div>
  );
}
