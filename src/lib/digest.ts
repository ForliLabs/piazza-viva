import { prisma } from "@/lib/db";
import type { EventRecord } from "@/lib/data";
import type { EventModel as PrismaEvent } from "@/generated/prisma/models";

function toRecord(event: PrismaEvent): EventRecord {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    startDate: event.startDate.toISOString(),
    endDate: event.endDate?.toISOString(),
    venue: event.venue,
    address: event.address,
    city: event.city,
    category: event.category as EventRecord["category"],
    organizer: event.organizer,
    organizerInfo: event.organizerInfo,
    price: event.price,
    image: event.image,
    imageUrl: event.imageUrl,
    featured: event.featured,
    latitude: event.latitude,
    longitude: event.longitude,
  };
}

export type DigestSection = {
  title: string;
  events: EventRecord[];
  empty: boolean;
};

export type Digest = {
  tonight: DigestSection;
  weekend: DigestSection;
  thisWeek: DigestSection;
  generatedAt: string;
};

export async function generateDigest(): Promise<Digest> {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Tonight: events starting between now and midnight
  const tonightEnd = new Date(today);
  tonightEnd.setDate(tonightEnd.getDate() + 1);

  const tonightEvents = await prisma.event.findMany({
    where: {
      status: "published",
      startDate: { gte: now, lt: tonightEnd },
    },
    orderBy: [{ featured: "desc" }, { startDate: "asc" }],
    take: 6,
  });

  // This weekend: Friday 18:00 to Sunday 23:59
  const dayOfWeek = now.getDay(); // 0=Sun, 6=Sat
  const daysToFriday = dayOfWeek <= 5 ? 5 - dayOfWeek : 6; // days until next Friday
  const friday = new Date(today);
  friday.setDate(today.getDate() + daysToFriday);
  friday.setHours(18, 0, 0, 0);

  const sunday = new Date(friday);
  sunday.setDate(friday.getDate() + 2);
  sunday.setHours(23, 59, 59, 999);

  // If we're already in the weekend, adjust start
  const weekendStart = now > friday ? now : friday;

  const weekendEvents = await prisma.event.findMany({
    where: {
      status: "published",
      startDate: { gte: weekendStart, lte: sunday },
    },
    orderBy: [{ featured: "desc" }, { startDate: "asc" }],
    take: 8,
  });

  // This week: next 7 days
  const weekEnd = new Date(today);
  weekEnd.setDate(today.getDate() + 7);

  const weekEvents = await prisma.event.findMany({
    where: {
      status: "published",
      startDate: { gte: now, lt: weekEnd },
    },
    orderBy: [{ featured: "desc" }, { startDate: "asc" }],
    take: 10,
  });

  // Determine title based on time of day
  const hour = now.getHours();
  const tonightTitle = hour >= 18
    ? "Stasera a Forlì"
    : hour >= 12
      ? "Questo pomeriggio e stasera"
      : "Oggi a Forlì";

  return {
    tonight: {
      title: tonightTitle,
      events: tonightEvents.map(toRecord),
      empty: tonightEvents.length === 0,
    },
    weekend: {
      title: "Questo weekend",
      events: weekendEvents.map(toRecord),
      empty: weekendEvents.length === 0,
    },
    thisWeek: {
      title: "Questa settimana",
      events: weekEvents.map(toRecord),
      empty: weekEvents.length === 0,
    },
    generatedAt: now.toISOString(),
  };
}
