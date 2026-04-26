import { createEvent, filterEvents, getAllEvents, normalizeCategory, normalizeDateFilter } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = normalizeCategory(searchParams.get("category") || undefined);
  const date = normalizeDateFilter(searchParams.get("date") || undefined);
  const events = filterEvents(await getAllEvents(), category, date);

  return Response.json({ events, total: events.length });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      title?: string;
      description?: string;
      startDate?: string;
      venue?: string;
      address?: string;
      city?: string;
      category?: string;
      organizer?: string;
      organizerInfo?: string;
      price?: number | null;
      image?: string;
    };

    const event = await createEvent({
      title: body.title || "",
      description: body.description || "",
      startDate: body.startDate || "",
      venue: body.venue || "",
      address: body.address || "",
      city: body.city,
      category: (body.category as Parameters<typeof createEvent>[0]["category"]) || "cultura",
      organizer: body.organizer,
      organizerInfo: body.organizerInfo,
      price: body.price,
      image: body.image,
    });

    // Emit domain event
    const { emit } = await import("@/lib/events");
    await emit("event.created", {
      eventId: event.id,
      category: event.category,
      organizerId: event.organizerId || undefined,
    });

    return Response.json({ event }, { status: 201 });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Non siamo riusciti a salvare l'evento.",
      },
      { status: 400 },
    );
  }
}
