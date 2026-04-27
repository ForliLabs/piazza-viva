import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  // Get attendees who opted into visibility
  const attendees = await prisma.eventAttendance.findMany({
    where: { eventId: id, type: "going", visible: true },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  // Get total count including non-visible
  const totalGoing = await prisma.eventAttendance.count({
    where: { eventId: id, type: "going" },
  });

  // Sum group sizes
  const groupResult = await prisma.eventAttendance.aggregate({
    where: { eventId: id, type: "going" },
    _sum: { groupSize: true },
  });

  const totalWithGroups = groupResult._sum.groupSize || totalGoing;

  return Response.json({
    attendees: attendees.map((a) => ({
      id: a.user.id,
      name: a.user.name || "Utente",
      groupSize: a.groupSize,
    })),
    totalGoing,
    totalWithGroups,
    visibleCount: attendees.length,
  });
}
