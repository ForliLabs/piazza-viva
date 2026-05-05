import { matchVenues } from "@/lib/venues";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const city = searchParams.get("city") || undefined;
  const capacity = searchParams.get("capacity");

  const venues = await matchVenues({
    category,
    city,
    capacity: capacity ? Number(capacity) : undefined,
  });

  return Response.json({ venues, total: venues.length });
}
