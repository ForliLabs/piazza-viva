// Public API: read-only endpoints with API key authentication
// Rate limited at 1000 requests/hour per API key

import { prisma } from "@/lib/db";
import { validateApiKey, checkRateLimit, RATE_LIMITS, rateLimitResponse, getRateLimitHeaders, getClientIP } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  // API key authentication
  const apiKey = request.headers.get("x-api-key");
  if (!validateApiKey(apiKey)) {
    return Response.json(
      { error: "API key required. Get yours at /api/docs" },
      { status: 401 },
    );
  }

  // Rate limiting per API key
  const rateResult = checkRateLimit(`api:${apiKey}`, RATE_LIMITS.api);
  if (!rateResult.allowed) {
    return rateLimitResponse(rateResult);
  }

  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city") || undefined;
  const category = searchParams.get("category") || undefined;
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);
  const offset = parseInt(searchParams.get("offset") || "0");

  try {
    const where: Record<string, unknown> = { status: "published" };
    if (city) where.city = city;
    if (category) where.category = category;
    if (from || to) {
      where.startDate = {};
      if (from) (where.startDate as Record<string, unknown>).gte = new Date(from);
      if (to) (where.startDate as Record<string, unknown>).lte = new Date(to);
    }

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        orderBy: { startDate: "asc" },
        take: limit,
        skip: offset,
        select: {
          id: true,
          title: true,
          description: true,
          startDate: true,
          endDate: true,
          venue: true,
          address: true,
          city: true,
          category: true,
          organizer: true,
          price: true,
          imageUrl: true,
          latitude: true,
          longitude: true,
          capacity: true,
        },
      }),
      prisma.event.count({ where }),
    ]);

    return Response.json(
      {
        data: events.map((e) => ({
          ...e,
          startDate: e.startDate.toISOString(),
          endDate: e.endDate?.toISOString() || null,
          url: `${process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it"}/events/${e.id}`,
        })),
        pagination: { total, limit, offset, hasMore: offset + limit < total },
      },
      { headers: getRateLimitHeaders(rateResult) },
    );
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
