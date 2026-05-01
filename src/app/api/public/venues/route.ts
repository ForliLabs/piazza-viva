// Public API: venues read-only endpoint

import { prisma } from "@/lib/db";
import { validateApiKey, checkRateLimit, RATE_LIMITS, rateLimitResponse, getRateLimitHeaders } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const apiKey = request.headers.get("x-api-key");
  if (!validateApiKey(apiKey)) {
    return Response.json({ error: "API key required" }, { status: 401 });
  }

  const rateResult = checkRateLimit(`api:${apiKey}`, RATE_LIMITS.api);
  if (!rateResult.allowed) return rateLimitResponse(rateResult);

  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city") || undefined;
  const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 200);

  try {
    const venues = await prisma.venue.findMany({
      where: city ? { city } : undefined,
      take: limit,
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        address: true,
        city: true,
        latitude: true,
        longitude: true,
        capacity: true,
        description: true,
        _count: { select: { events: true } },
      },
    });

    return Response.json(
      {
        data: venues.map((v) => ({
          ...v,
          eventCount: v._count.events,
          _count: undefined,
          url: `${process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it"}/venues/${v.slug}`,
        })),
        total: venues.length,
      },
      { headers: getRateLimitHeaders(rateResult) },
    );
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
