import { getCurrentUser } from "@/lib/auth";
import { followEntity, unfollowEntity } from "@/lib/social";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

  const body = (await request.json()) as { targetType?: "user" | "organizer" | "venue"; targetId?: string };
  if (!body.targetType || !body.targetId) {
    return Response.json({ error: "Dati mancanti" }, { status: 400 });
  }

  const follow = await followEntity(user.id, body.targetType, body.targetId);
  return Response.json({ follow }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

  const body = (await request.json()) as { targetType?: "user" | "organizer" | "venue"; targetId?: string };
  if (!body.targetType || !body.targetId) {
    return Response.json({ error: "Dati mancanti" }, { status: 400 });
  }

  await unfollowEntity(user.id, body.targetType, body.targetId);
  return Response.json({ ok: true });
}
