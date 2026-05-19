import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isEventRejectionCategory } from "@/lib/moderation";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Non autorizzato." }, { status: 403 });
  }

  const body = (await request.json()) as {
    action: "approve" | "reject" | "hide" | "publish";
    eventId?: string;
    eventIds?: string[];
    rejectionCategory?: string;
    rejectionReason?: string;
  };

  const ids = body.eventIds || (body.eventId ? [body.eventId] : []);
  if (ids.length === 0) {
    return Response.json({ error: "Nessun evento specificato." }, { status: 400 });
  }

  const rejectionCategory = typeof body.rejectionCategory === "string" ? body.rejectionCategory : "";
  const rejectionReason = typeof body.rejectionReason === "string" ? body.rejectionReason.trim() : "";

  switch (body.action) {
    case "approve":
    case "publish":
      await prisma.event.updateMany({
        where: { id: { in: ids } },
        data: { status: "published", rejectionCategory: null, rejectionReason: null },
      });
      return Response.json({ ok: true, action: "published", count: ids.length });

    case "reject":
      if (!rejectionCategory || !isEventRejectionCategory(rejectionCategory)) {
        return Response.json({ error: "Seleziona un motivo di rifiuto valido." }, { status: 400 });
      }
      if (rejectionCategory === "other" && !rejectionReason) {
        return Response.json({ error: "Aggiungi una nota per spiegare il rifiuto." }, { status: 400 });
      }
      if (rejectionReason.length > 500) {
        return Response.json({ error: "La nota di moderazione non può superare 500 caratteri." }, { status: 400 });
      }
      await prisma.event.updateMany({
        where: { id: { in: ids } },
        data: {
          status: "rejected",
          rejectionCategory,
          rejectionReason: rejectionReason || null,
        },
      });
      return Response.json({ ok: true, action: "rejected", count: ids.length });

    case "hide":
      await prisma.event.updateMany({
        where: { id: { in: ids } },
        data: { status: "draft", rejectionCategory: null, rejectionReason: null },
      });
      return Response.json({ ok: true, action: "hidden", count: ids.length });

    default:
      return Response.json({ error: "Azione non valida." }, { status: 400 });
  }
}
