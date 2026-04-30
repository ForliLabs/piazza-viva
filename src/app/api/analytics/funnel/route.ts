import { getEventFunnel, getEventAttribution } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId");
  if (!eventId) return Response.json({ error: "eventId richiesto" }, { status: 400 });

  const [funnel, attribution] = await Promise.all([
    getEventFunnel(eventId),
    getEventAttribution(eventId),
  ]);

  return Response.json({ funnel, attribution });
}
