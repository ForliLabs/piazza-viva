import { getCurrentUser } from "@/lib/auth";
import { createEvent, filterEvents, getAllEvents, normalizeCategory, normalizeDateFilter } from "@/lib/data";
import { validateEventInput } from "@/lib/validation";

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
    const user = await getCurrentUser();
    if (!user) {
      return Response.json({ error: "Accedi per pubblicare un evento." }, { status: 401 });
    }

    if (user.role !== "organizer" && user.role !== "admin") {
      return Response.json({ error: "Serve un account organizzatore per pubblicare eventi." }, { status: 403 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const validation = validateEventInput(body);
    if (!validation.success) {
      return Response.json({ error: validation.error }, { status: 400 });
    }

    const event = await createEvent({
      ...validation.data,
      category: validation.data.category as Parameters<typeof createEvent>[0]["category"],
      organizer: user.name?.trim() || user.email,
      organizerInfo: `Evento pubblicato da ${user.name?.trim() || user.email} su PiazzaViva.`,
      organizerId: user.id,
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
