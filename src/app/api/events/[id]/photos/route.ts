import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateEventMemory } from "@/lib/memory";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const photos = await prisma.eventPhoto.findMany({
    where: { eventId: id },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return Response.json({ photos });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Non autorizzato." }, { status: 401 });
  }

  const { id } = await params;

  // Only allow photo uploads for past events
  const event = await prisma.event.findUnique({
    where: { id },
    select: { startDate: true, status: true },
  });

  if (!event) {
    return Response.json({ error: "Evento non trovato." }, { status: 404 });
  }

  const hasStarted = new Date(event.startDate) < new Date();
  if (!hasStarted) {
    return Response.json(
      { error: "Potrai condividere foto solo dopo l'inizio dell'evento." },
      { status: 400 },
    );
  }

  try {
    const body = (await request.json()) as { imageUrl: string; caption?: string };
    const caption = body.caption?.trim();

    if (!body.imageUrl) {
      return Response.json({ error: "URL immagine richiesto." }, { status: 400 });
    }
    if (caption && caption.length > 180) {
      return Response.json({ error: "La didascalia non può superare 180 caratteri." }, { status: 400 });
    }

    const photo = await prisma.eventPhoto.create({
      data: {
        eventId: id,
        userId: user.id,
        imageUrl: body.imageUrl,
        caption: caption || null,
      },
      include: { user: { select: { id: true, name: true } } },
    });

    await generateEventMemory(id);

    return Response.json({ photo }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore." },
      { status: 400 },
    );
  }
}
