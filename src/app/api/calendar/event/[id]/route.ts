import { prisma } from "@/lib/db";
import { generateSingleEventICS } from "@/lib/calendar";

export const dynamic = "force-dynamic";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;

  const event = await prisma.event.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      startDate: true,
      endDate: true,
      venue: true,
      address: true,
      city: true,
      latitude: true,
      longitude: true,
    },
  });

  if (!event) {
    return new Response("Evento non trovato", { status: 404 });
  }

  const icsContent = generateSingleEventICS(event);
  const filename = `piazzaviva-${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}.ics`;

  return new Response(icsContent, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
