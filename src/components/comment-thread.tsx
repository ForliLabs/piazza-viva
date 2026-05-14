"use client";

import { useCallback, useEffect, useState } from "react";
import { NoCommentsState } from "@/components/empty-states";
import { useToast } from "@/components/toast";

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
  const { success, error: notifyError } = useToast();
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingComments, setLoadingComments] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [commentsError, setCommentsError] = useState<string | null>(null);

  const fetchComments = useCallback(async () => {
    try {
      const response = await fetch(`/api/comments?eventId=${eventId}`);
      if (!response.ok) {
        throw new Error("Non siamo riusciti a caricare i commenti.");
      }
      const data = (await response.json()) as { comments?: Comment[] };
      setComments(data.comments || []);
      setCommentsError(null);
    } catch (fetchError) {
      setCommentsError(
        fetchError instanceof Error
          ? fetchError.message
          : "Non siamo riusciti a caricare i commenti.",
      );
    } finally {
      setLoadingComments(false);
    }
  }, [eventId]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void fetchComments();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [fetchComments]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim()) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          text: text.trim(),
          parentId: replyTo || undefined,
        }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error || "Errore nel commento");
      }

      setText("");
      setReplyTo(null);
      setLoadingComments(true);
      await fetchComments();
      success(replyTo ? "Risposta pubblicata." : "Commento pubblicato.");
    } catch (submissionError) {
      const message =
        submissionError instanceof Error ? submissionError.message : "Errore nel commento";
      setError(message);
      notifyError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-zinc-950">Commenti</h2>
        <p className="text-sm text-zinc-600">
          Chiedi dettagli, organizza il gruppo o racconta cosa ti aspetti dall&apos;evento.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 rounded-[28px] border border-zinc-200 bg-white p-5 shadow-sm">
        {replyTo ? (
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <span>Rispondi al commento selezionato</span>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="font-semibold text-rose-700"
            >
              Annulla
            </button>
          </div>
        ) : null}
        <label htmlFor="comment-text" className="sr-only">
          Scrivi un commento
        </label>
        <textarea
          id="comment-text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={replyTo ? "Scrivi una risposta..." : "Scrivi un commento..."}
          maxLength={400}
          rows={3}
          className="w-full rounded-3xl border border-zinc-300 px-4 py-3 text-sm outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-zinc-500">Massimo 400 caratteri · usa un tono utile e rispettoso.</p>
          <button
            type="submit"
            disabled={loading || !text.trim()}
            className="rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:bg-zinc-400"
          >
            {loading ? "Invio..." : replyTo ? "Pubblica risposta" : "Pubblica commento"}
          </button>
        </div>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
      </form>

      {loadingComments ? (
        <div className="space-y-3">
          <div className="h-28 animate-pulse rounded-[24px] bg-zinc-100" />
          <div className="h-28 animate-pulse rounded-[24px] bg-zinc-100" />
        </div>
      ) : commentsError ? (
        <div className="rounded-[24px] border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          <p>{commentsError}</p>
          <button type="button" onClick={() => {
            setLoadingComments(true);
            void fetchComments();
          }} className="mt-3 font-semibold text-red-700 underline">
            Riprova
          </button>
        </div>
      ) : comments.length === 0 ? (
        <NoCommentsState />
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-zinc-950">{comment.user.name || "Utente"}</p>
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
                type="button"
                onClick={() => setReplyTo(comment.id)}
                className="mt-3 text-xs font-semibold text-rose-700 hover:text-rose-800"
              >
                Rispondi
              </button>

              {comment.replies && comment.replies.length > 0 ? (
                <div className="mt-4 space-y-3 border-l-2 border-zinc-100 pl-4">
                  {comment.replies.map((reply) => (
                    <div key={reply.id}>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-semibold text-zinc-950">{reply.user.name || "Utente"}</p>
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
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
