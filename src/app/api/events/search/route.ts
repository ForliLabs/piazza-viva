import { searchEvents } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";

  if (!q.trim()) {
    return Response.json({ events: [], total: 0 });
  }

  const events = await searchEvents(q);
  return Response.json({ events, total: events.length });
}
