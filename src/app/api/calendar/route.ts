import { getCurrentUser } from "@/lib/auth";
import { generateCalendarToken } from "@/lib/calendar";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it";

  if (user.calendarToken) {
    return Response.json({
      token: user.calendarToken,
      feedUrl: `${baseUrl}/api/calendar/feed/${user.calendarToken}`,
    });
  }

  return Response.json({ token: null, feedUrl: null });
}

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

  const token = await generateCalendarToken(user.id);
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it";

  return Response.json({
    token,
    feedUrl: `${baseUrl}/api/calendar/feed/${token}`,
  });
}
