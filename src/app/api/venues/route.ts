import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit, getClientIP, RATE_LIMITS, rateLimitResponse } from "@/lib/security";
import { validateVenueInput } from "@/lib/validation";
import { getAllVenues, searchVenues, createVenue } from "@/lib/venues";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");
  const city = searchParams.get("city") || undefined;

  if (query) {
    const venues = await searchVenues(query);
    return Response.json({ venues });
  }

  const venues = await getAllVenues(city);
  return Response.json({ venues, total: venues.length });
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "organizer" && user.role !== "admin")) {
      return Response.json({ error: "Solo organizzatori e admin possono creare luoghi." }, { status: 403 });
    }

    const rateLimit = checkRateLimit(`venues:${getClientIP(request)}`, RATE_LIMITS.general);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit);
    }

    const body = (await request.json()) as Record<string, unknown>;
    const validation = validateVenueInput(body);
    if (!validation.success) {
      return Response.json({ error: validation.error }, { status: 400 });
    }

    const venue = await createVenue(validation.data);
    return Response.json({ venue }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore creazione luogo" },
      { status: 400 },
    );
  }
}
