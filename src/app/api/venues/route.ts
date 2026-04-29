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
    const body = (await request.json()) as {
      name: string;
      address: string;
      city?: string;
      latitude: number;
      longitude: number;
      capacity?: number;
      description?: string;
    };

    if (!body.name || !body.address) {
      return Response.json({ error: "Nome e indirizzo sono obbligatori" }, { status: 400 });
    }

    const venue = await createVenue(body);
    return Response.json({ venue }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore creazione luogo" },
      { status: 400 },
    );
  }
}
