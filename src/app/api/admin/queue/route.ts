import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Non autorizzato." }, { status: 403 });
  }

  const body = (await request.json()) as {
    action: "approve" | "reject" | "hide" | "publish";
    eventId?: string;
    eventIds?: string[];
  };

  const ids = body.eventIds || (body.eventId ? [body.eventId] : []);
  if (ids.length === 0) {
    return Response.json({ error: "Nessun evento specificato." }, { status: 400 });
  }

  switch (body.action) {
    case "approve":
    case "publish":
      await prisma.event.updateMany({
        where: { id: { in: ids } },
        data: { status: "published" },
      });
      return Response.json({ ok: true, action: "published", count: ids.length });

    case "reject":
      await prisma.event.updateMany({
        where: { id: { in: ids } },
        data: { status: "rejected" },
      });
      return Response.json({ ok: true, action: "rejected", count: ids.length });

    case "hide":
      await prisma.event.updateMany({
        where: { id: { in: ids } },
        data: { status: "draft" },
      });
      return Response.json({ ok: true, action: "hidden", count: ids.length });

    default:
      return Response.json({ error: "Azione non valida." }, { status: 400 });
  }
}
