import { getCurrentUser } from "@/lib/auth";
import { extractVenuesFromEvents } from "@/lib/venues";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const result = await extractVenuesFromEvents();
    return Response.json(result);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore" },
      { status: 400 },
    );
  }
}
