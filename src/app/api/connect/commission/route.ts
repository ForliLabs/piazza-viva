import { getCurrentUser } from "@/lib/auth";
import { updateCommissionRate, getPlatformRevenue } from "@/lib/stripe-connect";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const revenue = await getPlatformRevenue();
    return Response.json(revenue);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore" },
      { status: 400 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { userId, rate } = (await request.json()) as { userId: string; rate: number };
    await updateCommissionRate(userId, rate);
    return Response.json({ success: true });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore" },
      { status: 400 },
    );
  }
}
