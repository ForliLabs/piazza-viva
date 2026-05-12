import { getCurrentUser } from "@/lib/auth";
import { updateEvent, getEventById } from "@/lib/data";
import { validateEventInput } from "@/lib/validation";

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
    const validation = validateEventInput(body);
    if (!validation.success) {
      return Response.json({ error: validation.error }, { status: 400 });
    }

    const updated = await updateEvent(id, {
      ...validation.data,
      category: validation.data.category as "cultura" | "musica" | "cibo" | "sport" | "universita" | "famiglia" | "tradizione" | "social",
      organizer: event.organizer,
      organizerInfo: event.organizerInfo,
      organizerId: event.organizerId || undefined,
    });

    return Response.json({ event: updated });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore nel salvataggio." },
      { status: 400 },
    );
  }
}
