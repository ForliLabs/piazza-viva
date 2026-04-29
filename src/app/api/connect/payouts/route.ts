import { getCurrentUser } from "@/lib/auth";
import { getOrganizerPayouts, getPayoutSummary } from "@/lib/stripe-connect";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

    const [payouts, summary] = await Promise.all([
      getOrganizerPayouts(user.id),
      getPayoutSummary(user.id),
    ]);

    return Response.json({ payouts, summary });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore" },
      { status: 400 },
    );
  }
}
