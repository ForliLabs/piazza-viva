import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      eventId: string;
      source?: string;
      utmSource?: string;
      utmMedium?: string;
      utmCampaign?: string;
      referrer?: string;
    };

    if (!body.eventId) {
      return Response.json({ error: "eventId required" }, { status: 400 });
    }

    await prisma.eventView.create({
      data: {
        eventId: body.eventId,
        source: body.source || null,
        utmSource: body.utmSource || null,
        utmMedium: body.utmMedium || null,
        utmCampaign: body.utmCampaign || null,
        referrer: body.referrer || null,
      },
    });

    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Failed to track view" }, { status: 500 });
  }
}
