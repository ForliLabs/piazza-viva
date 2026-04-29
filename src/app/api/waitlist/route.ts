import { getCurrentUser } from "@/lib/auth";
import { joinWaitlist, leaveWaitlist, getWaitlistPosition, getWaitlistDepth } from "@/lib/waitlist";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId");
  if (!eventId) return Response.json({ error: "eventId richiesto" }, { status: 400 });

  const user = await getCurrentUser();
  const depth = await getWaitlistDepth(eventId);
  const position = user ? await getWaitlistPosition(user.id, eventId) : null;

  return Response.json({ depth, position });
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

    const { eventId, action } = (await request.json()) as { eventId: string; action?: string };

    if (action === "leave") {
      await leaveWaitlist(user.id, eventId);
      return Response.json({ success: true });
    }

    const entry = await joinWaitlist(user.id, eventId);
    return Response.json({ entry, position: entry.position });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore" },
      { status: 400 },
    );
  }
}
