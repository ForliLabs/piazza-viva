import { getCurrentUser } from "@/lib/auth";
import { setUserInterests } from "@/lib/onboarding";
import type { EventCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { interests } = (await request.json()) as { interests: EventCategory[] };
    if (!interests || !Array.isArray(interests) || interests.length === 0) {
      return Response.json({ error: "Seleziona almeno una categoria" }, { status: 400 });
    }

    const saved = await setUserInterests(user.id, interests);
    return Response.json({ interests: saved });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore" },
      { status: 400 },
    );
  }
}
