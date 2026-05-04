import { getCurrentUser } from "@/lib/auth";
import { buildOrganizerCopilot } from "@/lib/ai";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

  const body = (await request.json()) as { eventId?: string };
  if (!body.eventId) return Response.json({ error: "eventId richiesto" }, { status: 400 });

  const event = await prisma.event.findUnique({ where: { id: body.eventId } });
  if (!event) return Response.json({ error: "Evento non trovato" }, { status: 404 });
  if (event.organizerId && event.organizerId !== user.id && user.role !== "admin") {
    return Response.json({ error: "Non autorizzato" }, { status: 403 });
  }

  const insight = await buildOrganizerCopilot(body.eventId);
  return Response.json({ insight });
}
