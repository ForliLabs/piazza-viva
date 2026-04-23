import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Non autorizzato." }, { status: 403 });
  }

  const body = (await request.json()) as {
    action: string;
    userId: string;
    role?: string;
  };

  if (body.action === "updateRole") {
    if (!body.userId || !body.role) {
      return Response.json({ error: "Dati mancanti." }, { status: 400 });
    }

    if (!["user", "organizer", "admin"].includes(body.role)) {
      return Response.json({ error: "Ruolo non valido." }, { status: 400 });
    }

    // Prevent self-demotion
    if (body.userId === user.id && body.role !== "admin") {
      return Response.json({ error: "Non puoi rimuovere il tuo ruolo admin." }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: body.userId },
      data: { role: body.role },
    });

    return Response.json({ ok: true });
  }

  return Response.json({ error: "Azione non valida." }, { status: 400 });
}
