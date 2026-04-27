import { getCurrentUser } from "@/lib/auth";
import { getEventById } from "@/lib/data";
import { prisma } from "@/lib/db";
import { emit } from "@/lib/events";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Non autorizzato." }, { status: 401 });
  }

  const { id } = await params;
  const event = await getEventById(id);
  if (!event) {
    return Response.json({ error: "Evento non trovato." }, { status: 404 });
  }

  if (event.organizerId !== user.id && user.role !== "admin") {
    return Response.json({ error: "Non autorizzato." }, { status: 403 });
  }

  try {
    await prisma.event.update({
      where: { id },
      data: { status: "cancelled" },
    });

    // Emit domain event to notify attendees
    await emit("event.cancelled", { eventId: id, title: event.title });

    return Response.json({ cancelled: true });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore nella cancellazione." },
      { status: 400 },
    );
  }
}
