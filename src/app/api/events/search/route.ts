import { searchEvents } from "@/lib/data";
import { checkRateLimit, getClientIP, RATE_LIMITS, rateLimitResponse } from "@/lib/security";
import { validateSearchQuery } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const rateLimit = checkRateLimit(`search:${getClientIP(request)}`, RATE_LIMITS.search);
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit);
  }

  const { searchParams } = new URL(request.url);
  const validation = validateSearchQuery(searchParams.get("q"));

  if (!validation.success) {
    return Response.json({ events: [], total: 0 });
  }

  const events = await searchEvents(validation.data);
  return Response.json({ events, total: events.length });
}
