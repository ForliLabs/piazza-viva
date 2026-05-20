import { getCurrentUser } from "@/lib/auth";
import { updateVenueAvailability } from "@/lib/venues";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

  const { id } = await context.params;
  const body = (await request.json()) as { availability?: string };
  if (!body.availability) return Response.json({ error: "Disponibilità mancante" }, { status: 400 });

  try {
    const venue = await updateVenueAvailability(id, user.id, body.availability, user.role === "admin");
    return Response.json({ venue });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Aggiornamento non riuscito" },
      { status: 400 },
    );
  }
}
