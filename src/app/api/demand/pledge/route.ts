import { getCurrentUser } from "@/lib/auth";
import { createPledge } from "@/lib/pledges";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

  try {
    const body = (await request.json()) as { requestId?: string; amount?: number; note?: string };
    if (!body.requestId || typeof body.amount !== "number") {
      return Response.json({ error: "Richiesta e importo obbligatori" }, { status: 400 });
    }

    const result = await createPledge({
      userId: user.id,
      requestId: body.requestId,
      amount: body.amount,
      note: body.note,
    });

    return Response.json(result, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Pledge non salvato" },
      { status: 400 },
    );
  }
}
