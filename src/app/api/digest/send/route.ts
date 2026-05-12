import { prisma } from "@/lib/db";
import { generateDigest } from "@/lib/digest";
import { sendDigestEmail } from "@/lib/email";
import { formatEventCardDate, formatPrice } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  // Simple auth check via secret header (for cron jobs)
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    if (process.env.NODE_ENV === "production") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
  } else if (authHeader !== `Bearer ${cronSecret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const digest = await generateDigest();
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it";

    const users = await prisma.user.findMany({
      where: {
        email: { not: "" },
        NOT: {
          notificationPreferences: {
            some: { channel: "email", category: "digest", enabled: false },
          },
        },
      },
      select: { email: true, name: true },
    });

    const allEvents = [
      ...digest.tonight.events,
      ...digest.weekend.events,
      ...digest.thisWeek.events,
    ];

    // Deduplicate events by id
    const seen = new Set<string>();
    const uniqueEvents = allEvents.filter((e) => {
      if (seen.has(e.id)) return false;
      seen.add(e.id);
      return true;
    });

    if (uniqueEvents.length === 0) {
      return Response.json({ sent: 0, message: "No events to include in digest" });
    }

    const emailEvents = uniqueEvents.slice(0, 8).map((event) => ({
      title: event.title,
      date: formatEventCardDate(event.startDate),
      venue: event.venue,
      url: `${baseUrl}/events/${event.id}`,
      price: formatPrice(event.price),
      category: event.category,
    }));

    let sent = 0;
    for (const user of users) {
      const success = await sendDigestEmail({
        to: user.email,
        name: user.name || "utente",
        events: emailEvents,
        digestTitle: digest.tonight.title,
      });
      if (success) sent++;
    }

    return Response.json({ sent, total: users.length });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to send digest" },
      { status: 500 },
    );
  }
}
