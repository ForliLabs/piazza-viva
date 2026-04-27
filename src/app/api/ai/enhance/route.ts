import { getCurrentUser } from "@/lib/auth";
import { enhanceDescription } from "@/lib/ai";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Non autorizzato." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      title: string;
      description: string;
      venue: string;
      city: string;
    };

    const enhanced = await enhanceDescription(body.title, body.description, body.venue, body.city);
    return Response.json({ enhanced });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore." },
      { status: 400 },
    );
  }
}
