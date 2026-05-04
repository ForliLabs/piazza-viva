import { getCurrentUser } from "@/lib/auth";
import { createEventRequest, getEventRequests, upvoteEventRequest, getDemandSignals } from "@/lib/waitlist";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const view = searchParams.get("view");

  if (view === "signals") {
    const signals = await getDemandSignals();
    return Response.json(signals);
  }

  const requests = await getEventRequests();
  return Response.json({ requests });
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

    const body = (await request.json()) as {
      action?: string;
      requestId?: string;
      category?: string;
      title?: string;
      description?: string;
      pledgeTarget?: number;
    };

    if (body.action === "upvote" && body.requestId) {
      const updated = await upvoteEventRequest(body.requestId);
      return Response.json({ request: updated });
    }

    if (!body.category || !body.title) {
      return Response.json({ error: "Categoria e titolo sono obbligatori" }, { status: 400 });
    }

    const eventRequest = await createEventRequest(user.id, {
      category: body.category,
      title: body.title,
      description: body.description,
      pledgeTarget: body.pledgeTarget,
    });

    return Response.json({ request: eventRequest }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore" },
      { status: 400 },
    );
  }
}
