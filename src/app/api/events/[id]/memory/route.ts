import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateEventMemory, getEventMemory } from "@/lib/memory";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const memory = await getEventMemory(id);
  return Response.json({ memory });
}

export async function POST(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

  const { id } = await context.params;
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return Response.json({ error: "Evento non trovato" }, { status: 404 });
  if (event.organizerId && event.organizerId !== user.id && user.role !== "admin") {
    return Response.json({ error: "Non autorizzato" }, { status: 403 });
  }

  const memory = await generateEventMemory(id);
  return Response.json({ memory });
}
