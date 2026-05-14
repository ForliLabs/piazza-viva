import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isSameOriginRequest, sanitizeObject } from "@/lib/security";
import { validateProfileInput } from "@/lib/validation";

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Non autenticato." }, { status: 401 });
  }

  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Origine della richiesta non valida." }, { status: 403 });
  }

  const body = (await request.json()) as Record<string, unknown>;
  const validation = validateProfileInput(body);
  if (!validation.success) {
    return Response.json({ error: validation.error }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: sanitizeObject(validation.data),
  });

  return Response.json({ ok: true });
}
