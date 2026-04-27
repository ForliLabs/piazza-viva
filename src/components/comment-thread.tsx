"use client";

import { useEffect, useState, useCallback } from "react";

type Comment = {
  id: string;
  text: string;
  createdAt: string;
  user: { id: string; name: string | null };
  replies?: Comment[];
};

type CommentThreadProps = {
  eventId: string;
};

export default function CommentThread({ eventId }: CommentThreadProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchComments = useCallback(async () => {
    try {
      const res = await fetch(`/api/comments?eventId=${eventId}`);
      if (!res.ok) return;
      const data = await res.json();
      setComments(data.comments || []);
    } catch {
      // Fail silently
    }
  }, [eventId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          text: text.trim(),
          parentId: replyTo || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setText("");
      setReplyTo(null);
      await fetchComments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore nel commento");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-zinc-950">Commenti</h2>

      <form onSubmit={handleSubmit} className="space-y-3">
        {replyTo && (
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <span>Rispondi al commento</span>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="font-semibold text-rose-700"
            >
              Annulla
            </button>
          </div>
        )}
        <div className="flex gap-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={replyTo ? "Scrivi una risposta..." : "Scrivi un commento..."}
            maxLength={1000}
            className="flex-1 rounded-2xl border border-zinc-300 px-4 py-3 text-sm outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          />
          <button
            type="submit"
            disabled={loading || !text.trim()}
            className="rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white hover:bg-zinc-800 disabled:bg-zinc-400"
          >
            {loading ? "..." : "Invia"}
          </button>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>

      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="rounded-2xl border border-zinc-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-zinc-950">
                {comment.user.name || "Utente"}
              </p>
              <p className="text-xs text-zinc-400">
                {new Date(comment.createdAt).toLocaleDateString("it-IT", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
            <p className="mt-2 text-sm leading-6 text-zinc-700">{comment.text}</p>
            <button
              onClick={() => setReplyTo(comment.id)}
              className="mt-2 text-xs font-semibold text-rose-700 hover:text-rose-800"
            >
              Rispondi
            </button>

            {comment.replies && comment.replies.length > 0 && (
              <div className="mt-3 space-y-3 border-l-2 border-zinc-100 pl-4">
                {comment.replies.map((reply) => (
                  <div key={reply.id}>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold text-zinc-950">
                        {reply.user.name || "Utente"}
                      </p>
                      <p className="text-[10px] text-zinc-400">
                        {new Date(reply.createdAt).toLocaleDateString("it-IT", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-zinc-600">{reply.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {comments.length === 0 && (
          <p className="py-6 text-center text-sm text-zinc-500">
            Nessun commento ancora. Inizia la conversazione!
          </p>
        )}
      </div>
    </div>
  );
}
