import { getCurrentUser } from "@/lib/auth";
import { classifyEvent } from "@/lib/ai";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Non autorizzato." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as { title: string; description: string };
    const result = await classifyEvent(body.title, body.description);
    return Response.json(result);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore." },
      { status: 400 },
    );
  }
}
