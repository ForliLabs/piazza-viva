import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Non autenticato." }, { status: 401 });
  }

  const body = (await request.json()) as { name?: string; bio?: string; interests?: string };

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: body.name?.trim() || user.name,
      bio: body.bio?.trim() ?? user.bio,
      interests: body.interests ?? user.interests,
    },
  });

  return Response.json({ ok: true });
}
