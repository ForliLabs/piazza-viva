import { getCurrentUser } from "@/lib/auth";
import { getSocialFeed, getSuggestedFollows } from "@/lib/social";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

  const [feed, suggestions] = await Promise.all([
    getSocialFeed(user.id),
    getSuggestedFollows(user.id),
  ]);

  return Response.json({ feed, suggestions });
}
