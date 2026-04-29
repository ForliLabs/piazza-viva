import { getCurrentUser } from "@/lib/auth";
import { getConnectStatus } from "@/lib/stripe-connect";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

    const status = await getConnectStatus(user.id);
    return Response.json(status);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore" },
      { status: 400 },
    );
  }
}
