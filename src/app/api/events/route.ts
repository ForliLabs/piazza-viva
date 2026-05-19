import { getCurrentUser } from "@/lib/auth";
import {
  createEvent,
  createEventSeries,
  filterEvents,
  getAllEvents,
  normalizeCategory,
  normalizeDateFilter,
} from "@/lib/data";
import { generateSeriesDatesFromRule, isSupportedRecurrenceRule } from "@/lib/recurrence";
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

    const seriesName = typeof body.seriesName === "string" ? body.seriesName.trim() : "";
    const recurrenceRule = typeof body.recurrenceRule === "string" ? body.recurrenceRule.trim() : "";

    const baseInput = {
      ...validation.data,
      category: validation.data.category as Parameters<typeof createEvent>[0]["category"],
      organizer: user.name?.trim() || user.email,
      organizerInfo: `Evento pubblicato da ${user.name?.trim() || user.email} su PiazzaViva.`,
      organizerId: user.id,
    };

    const eventResult =
      seriesName && recurrenceRule
        ? (() => {
            if (!isSupportedRecurrenceRule(recurrenceRule)) {
              throw new Error("La regola di ricorrenza non è supportata.");
            }

            const instances = generateSeriesDatesFromRule(
              new Date(validation.data.startDate),
              validation.data.endDate ? new Date(validation.data.endDate) : null,
              recurrenceRule,
            );

            return createEventSeries(
              {
                ...baseInput,
                seriesName,
                recurrenceRule,
              },
              instances,
            );
          })()
        : createEvent(baseInput);

    const result = await eventResult;
    const event = "events" in result ? result.events[0] : result;

    // Emit domain event
    const { emit } = await import("@/lib/events");
    await emit("event.created", {
      eventId: event.id,
      category: event.category,
      organizerId: event.organizerId || undefined,
    });

    return Response.json(
      {
        event,
        series: "events" in result ? { id: result.seriesId, count: result.events.length } : null,
      },
      { status: 201 },
    );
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
