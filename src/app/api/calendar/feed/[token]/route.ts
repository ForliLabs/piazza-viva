import { getUserByCalendarToken, getUserGoingEvents, generateICSFile } from "@/lib/calendar";

export const dynamic = "force-dynamic";

type RouteParams = {
  params: Promise<{ token: string }>;
};

export async function GET(_request: Request, { params }: RouteParams) {
  const { token } = await params;

  const user = await getUserByCalendarToken(token);
  if (!user) {
    return new Response("Token non valido", { status: 401 });
  }

  const events = await getUserGoingEvents(user.id);
  const calendarName = `PiazzaViva — ${user.name || "I miei eventi"}`;
  const icsContent = generateICSFile(events, calendarName);

  return new Response(icsContent, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}
