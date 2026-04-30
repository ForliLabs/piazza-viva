import { getCurrentUser } from "@/lib/auth";
import { getOrganizerAnalytics } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

  const analytics = await getOrganizerAnalytics(user.id);
  return Response.json(analytics);
}
