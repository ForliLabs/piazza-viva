import { getCurrentUser } from "@/lib/auth";
import { updateEvent, getEventById } from "@/lib/data";

export async function PATCH(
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

  // Only organizer owner or admin can edit
  if (event.organizerId !== user.id && user.role !== "admin") {
    return Response.json({ error: "Non autorizzato a modificare questo evento." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const updated = await updateEvent(id, {
      title: body.title as string | undefined,
      description: body.description as string | undefined,
      startDate: body.startDate as string | undefined,
      venue: body.venue as string | undefined,
      address: body.address as string | undefined,
      city: body.city as string | undefined,
      category: body.category as "cultura" | "musica" | "cibo" | "sport" | "universita" | "famiglia" | "tradizione" | "social" | undefined,
      price: body.price as number | null | undefined,
      image: body.image as string | undefined,
      imageUrl: body.imageUrl as string | undefined,
      capacity: body.capacity as number | undefined,
    });

    return Response.json({ event: updated });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore nel salvataggio." },
      { status: 400 },
    );
  }
}
