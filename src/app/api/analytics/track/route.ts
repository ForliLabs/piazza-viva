import { trackFunnelEvent, batchTrackFunnelEvents, type FunnelAction } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      events?: Array<{ eventId: string; sessionId: string; action: FunnelAction; channel?: string }>;
      eventId?: string;
      sessionId?: string;
      action?: FunnelAction;
      channel?: string;
    };

    // Batch tracking
    if (body.events && Array.isArray(body.events)) {
      const count = await batchTrackFunnelEvents(body.events);
      return Response.json({ tracked: count });
    }

    // Single event tracking
    if (!body.eventId || !body.sessionId || !body.action) {
      return Response.json({ error: "eventId, sessionId e action sono obbligatori" }, { status: 400 });
    }

    await trackFunnelEvent({
      eventId: body.eventId,
      sessionId: body.sessionId,
      action: body.action,
      channel: body.channel,
    });

    return Response.json({ tracked: true });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore" },
      { status: 400 },
    );
  }
}
