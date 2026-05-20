import { getCurrentUser } from "@/lib/auth";
import { updateVenueDetails } from "@/lib/venues";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

  const { id } = await context.params;
  const body = (await request.json()) as {
    description?: string | null;
    capacity?: number | null;
    accessibility?: string | null;
    photos?: string | null;
  };

  try {
    const venue = await updateVenueDetails(
      id,
      user.id,
      {
        description:
          body.description !== undefined ? body.description?.trim() || null : undefined,
        capacity:
          body.capacity === null ? null : typeof body.capacity === "number" ? body.capacity : undefined,
        accessibility: body.accessibility ?? undefined,
        photos: body.photos ?? undefined,
      },
      user.role === "admin",
    );
    return Response.json({ venue });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Aggiornamento venue non riuscito" },
      { status: 400 },
    );
  }
}
