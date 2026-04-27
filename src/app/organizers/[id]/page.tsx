import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import EventCard from "@/components/event-card";
import type { EventRecord, EventCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

type OrganizerPageProps = {
  params: Promise<{ id: string }>;
};

export default async function OrganizerProfilePage({ params }: OrganizerPageProps) {
  const { id } = await params;

  const organizer = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, bio: true, role: true, createdAt: true },
  });

  if (!organizer || (organizer.role !== "organizer" && organizer.role !== "admin")) {
    notFound();
  }

  const now = new Date();
  const [upcomingEvents, pastEvents, totalTickets] = await Promise.all([
    prisma.event.findMany({
      where: { organizerId: id, status: "published", startDate: { gte: now } },
      orderBy: { startDate: "asc" },
      take: 12,
    }),
    prisma.event.findMany({
      where: { organizerId: id, status: "published", startDate: { lt: now } },
      orderBy: { startDate: "desc" },
      take: 6,
    }),
    prisma.ticket.count({
      where: {
        event: { organizerId: id },
        status: { in: ["active", "used"] },
      },
    }),
  ]);

  function toRecord(e: typeof upcomingEvents[0]): EventRecord {
    return {
      id: e.id, title: e.title, description: e.description,
      startDate: e.startDate.toISOString(), endDate: e.endDate?.toISOString(),
      venue: e.venue, address: e.address, city: e.city,
      category: e.category as EventCategory, organizer: e.organizer,
      organizerInfo: e.organizerInfo, price: e.price, image: e.image,
      imageUrl: e.imageUrl, featured: e.featured,
      latitude: e.latitude, longitude: e.longitude,
    };
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-6 py-10 lg:px-8 lg:py-14">
      <section className="rounded-[36px] bg-white p-8 shadow-sm ring-1 ring-zinc-200 lg:p-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
              Organizzatore
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-zinc-950">
              {organizer.name || "Organizzatore"}
            </h1>
            {organizer.bio && (
              <p className="max-w-2xl text-base leading-7 text-zinc-600">
                {organizer.bio}
              </p>
            )}
          </div>
          <div className="flex gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-zinc-950">{upcomingEvents.length + pastEvents.length}</p>
              <p className="text-sm text-zinc-500">Eventi</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-zinc-950">{totalTickets}</p>
              <p className="text-sm text-zinc-500">Biglietti</p>
            </div>
          </div>
        </div>
      </section>

      {upcomingEvents.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-zinc-950">Prossimi eventi</h2>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {upcomingEvents.map((e) => (
              <EventCard key={e.id} event={toRecord(e)} />
            ))}
          </div>
        </section>
      )}

      {pastEvents.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-zinc-950">Eventi passati</h2>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {pastEvents.map((e) => (
              <EventCard key={e.id} event={toRecord(e)} />
            ))}
          </div>
        </section>
      )}

      {upcomingEvents.length === 0 && pastEvents.length === 0 && (
        <div className="rounded-[24px] border border-dashed border-zinc-300 bg-white px-8 py-12 text-center">
          <p className="text-zinc-600">Nessun evento ancora pubblicato.</p>
          <Link href="/events" className="mt-4 inline-block text-sm font-semibold text-rose-700">
            Esplora tutti gli eventi →
          </Link>
        </div>
      )}
    </div>
  );
}
