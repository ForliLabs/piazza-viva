import { getCurrentUser } from "@/lib/auth";
import { getRecommendedEvents, getPopularEvents } from "@/lib/recommendations";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();

  if (user) {
    const events = await getRecommendedEvents(user.id, 6);
    return Response.json({ events, personalized: true });
  }

  const events = await getPopularEvents(6);
  return Response.json({ events, personalized: false });
}
