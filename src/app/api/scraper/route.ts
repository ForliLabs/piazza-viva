import { getCurrentUser } from "@/lib/auth";
import { runAllScrapers, getScrapingSources } from "@/lib/scrapers";
import { prisma } from "@/lib/db";

// Run scrapers (admin only)
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Accesso non autorizzato." }, { status: 403 });
  }

  const body = (await request.json()) as { action: string; sourceId?: string; data?: Record<string, unknown> };

  if (body.action === "run") {
    const results = await runAllScrapers();
    return Response.json({ results });
  }

  if (body.action === "add-source") {
    const data = body.data as { name: string; type: string; url: string } | undefined;
    if (!data?.name || !data?.url || !data?.type) {
      return Response.json({ error: "Dati incompleti." }, { status: 400 });
    }
    const source = await prisma.scrapedSource.create({
      data: { name: data.name, type: data.type, url: data.url },
    });
    return Response.json({ source }, { status: 201 });
  }

  if (body.action === "approve" && body.sourceId) {
    await prisma.event.update({
      where: { id: body.sourceId },
      data: { status: "published", source: "verified" },
    });
    return Response.json({ ok: true });
  }

  if (body.action === "reject" && body.sourceId) {
    await prisma.event.delete({ where: { id: body.sourceId } });
    return Response.json({ ok: true });
  }

  return Response.json({ error: "Azione non valida." }, { status: 400 });
}

// Get scraping sources and pending events
export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Accesso non autorizzato." }, { status: 403 });
  }

  const [sources, pendingEvents] = await Promise.all([
    getScrapingSources(),
    prisma.event.findMany({
      where: { source: "scraped", status: "draft" },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return Response.json({ sources, pendingEvents });
}
