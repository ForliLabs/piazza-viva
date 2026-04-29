import { getCurrentUser } from "@/lib/auth";
import { claimVenue, approveVenueClaim } from "@/lib/venues";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

    const { venueId, action } = (await request.json()) as { venueId: string; action?: string };

    if (action === "approve" && user.role === "admin") {
      await approveVenueClaim(venueId);
      return Response.json({ success: true });
    }

    const venue = await claimVenue(venueId, user.id);
    return Response.json({ venue });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore" },
      { status: 400 },
    );
  }
}
