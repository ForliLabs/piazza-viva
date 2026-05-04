import { getCurrentUser, toggleAttendance, getEventAttendance, getUserAttendance } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json({ error: "Devi effettuare il login." }, { status: 401 });
    }

    const body = (await request.json()) as {
      eventId: string;
      type: "going" | "interested";
      visible?: boolean;
      groupSize?: number;
    };
    if (!body.eventId || !body.type) {
      return Response.json({ error: "Dati mancanti." }, { status: 400 });
    }

    const result = await toggleAttendance(user.id, body.eventId, body.type, {
      visible: body.visible,
      groupSize: body.groupSize,
    });
    const counts = await getEventAttendance(body.eventId);

    // Emit domain event
    const { emit } = await import("@/lib/events");
    if (result) {
      await emit("attendance.created", { userId: user.id, eventId: body.eventId, type: body.type });
    } else {
      await emit("attendance.removed", { userId: user.id, eventId: body.eventId });
    }

    return Response.json({ attendance: result, counts });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore." },
      { status: 400 },
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId");

  if (!eventId) {
    return Response.json({ error: "eventId richiesto." }, { status: 400 });
  }

  const counts = await getEventAttendance(eventId);
  const user = await getCurrentUser();
  const userAttendance = user ? await getUserAttendance(user.id, eventId) : null;

  return Response.json({ counts, userAttendance });
}
