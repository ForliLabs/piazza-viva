import { getCurrentUser } from "@/lib/auth";
import { getEventById, createEvent } from "@/lib/data";
import type { CreateEventInput } from "@/lib/types";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Non autorizzato." }, { status: 401 });
  }

  const { id } = await params;
  const original = await getEventById(id);
  if (!original) {
    return Response.json({ error: "Evento non trovato." }, { status: 404 });
  }

  if (original.organizerId !== user.id && user.role !== "admin") {
    return Response.json({ error: "Non autorizzato." }, { status: 403 });
  }

  try {
    // Clone all fields except dates, status, and IDs
    const input: CreateEventInput = {
      title: `${original.title} (copia)`,
      description: original.description,
      startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 1 week from now
      venue: original.venue,
      address: original.address,
      city: original.city,
      category: original.category,
      organizer: original.organizer,
      organizerInfo: original.organizerInfo,
      price: original.price,
      image: original.image,
      imageUrl: original.imageUrl || undefined,
      latitude: original.latitude,
      longitude: original.longitude,
      capacity: original.capacity || undefined,
      organizerId: user.id,
    };

    const duplicated = await createEvent(input);
    return Response.json({ event: duplicated }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore nella duplicazione." },
      { status: 400 },
    );
  }
}
