import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { emit } from "@/lib/events";

export const dynamic = "force-dynamic";

const ITALIAN_PROFANITY = ["cazzo", "merda", "stronzo", "vaffanculo", "puttana", "minchia", "coglione"];

function isFlagged(text: string): boolean {
  const lower = text.toLowerCase();
  return ITALIAN_PROFANITY.some((word) => lower.includes(word));
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId");
  if (!eventId) {
    return Response.json({ error: "eventId richiesto." }, { status: 400 });
  }

  const comments = await prisma.comment.findMany({
    where: { eventId, flagged: false },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: "asc" },
    take: 100,
  });

  // Group into threads (top-level + replies)
  const topLevel = comments.filter((c) => !c.parentId);
  const replies = comments.filter((c) => c.parentId);

  const threads = topLevel.map((comment) => ({
    ...comment,
    replies: replies.filter((r) => r.parentId === comment.id),
  }));

  return Response.json({ comments: threads, total: comments.length });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Devi effettuare il login." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      eventId: string;
      text: string;
      parentId?: string;
    };

    if (!body.eventId || !body.text?.trim()) {
      return Response.json({ error: "Dati mancanti." }, { status: 400 });
    }

    if (body.text.length > 1000) {
      return Response.json({ error: "Il commento è troppo lungo (max 1000 caratteri)." }, { status: 400 });
    }

    // Rate limiting: max 10 comments per hour per user
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentCount = await prisma.comment.count({
      where: { userId: user.id, createdAt: { gte: oneHourAgo } },
    });
    if (recentCount >= 10) {
      return Response.json({ error: "Troppi commenti. Riprova tra un po'." }, { status: 429 });
    }

    // If parentId, ensure it exists and is a top-level comment (1 level deep)
    if (body.parentId) {
      const parent = await prisma.comment.findUnique({ where: { id: body.parentId } });
      if (!parent) {
        return Response.json({ error: "Commento genitore non trovato." }, { status: 404 });
      }
      if (parent.parentId) {
        return Response.json({ error: "Le risposte nidificate non sono supportate." }, { status: 400 });
      }
    }

    const flagged = isFlagged(body.text);

    const comment = await prisma.comment.create({
      data: {
        eventId: body.eventId,
        userId: user.id,
        text: body.text.trim(),
        parentId: body.parentId || null,
        flagged,
      },
      include: { user: { select: { id: true, name: true } } },
    });

    // Emit domain event
    await emit("comment.created", {
      commentId: comment.id,
      eventId: body.eventId,
      userId: user.id,
    });

    return Response.json({ comment, flagged }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore." },
      { status: 400 },
    );
  }
}
