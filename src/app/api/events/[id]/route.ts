import { getEventById } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const event = await getEventById(id);

  if (!event) {
    return Response.json({ error: "Evento non trovato." }, { status: 404 });
  }

  return Response.json({ event });
}
