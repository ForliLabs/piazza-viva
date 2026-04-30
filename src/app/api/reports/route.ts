import { getCurrentUser } from "@/lib/auth";
import { reportEvent, getEventReports, reviewReport } from "@/lib/verification";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Non autorizzato" }, { status: 401 });
  }

  const reports = await getEventReports();
  return Response.json({ reports });
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

    const body = (await request.json()) as {
      action?: string;
      reportId?: string;
      decision?: string;
      eventId?: string;
      category?: string;
      reason?: string;
    };

    // Admin review
    if (body.action === "review" && user.role === "admin" && body.reportId) {
      const result = await reviewReport(body.reportId, body.decision as "reviewed" | "dismissed");
      return Response.json({ report: result });
    }

    // User report
    if (!body.eventId || !body.category) {
      return Response.json({ error: "Evento e categoria sono obbligatori" }, { status: 400 });
    }

    const report = await reportEvent(user.id, body.eventId, body.category, body.reason);
    return Response.json({ report }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore" },
      { status: 400 },
    );
  }
}
