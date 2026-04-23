import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) {
    return Response.json({ error: "Event not found" }, { status: 404 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      function sendEvent(data: Record<string, unknown>) {
        const message = `data: ${JSON.stringify(data)}\n\n`;
        try {
          controller.enqueue(encoder.encode(message));
        } catch {
          // Stream closed
        }
      }

      // Send initial state
      const [goingCount, interestedCount, ticketCount] = await Promise.all([
        prisma.eventAttendance.count({ where: { eventId: id, type: "going" } }),
        prisma.eventAttendance.count({ where: { eventId: id, type: "interested" } }),
        prisma.ticket.count({ where: { eventId: id, status: { in: ["active", "used"] } } }),
      ]);

      const now = new Date();
      const startDate = new Date(event.startDate);
      const endDate = event.endDate ? new Date(event.endDate) : null;
      const isHappeningNow = startDate <= now && (!endDate || endDate >= now);
      const capacityUsed = event.capacity ? ticketCount : null;
      const capacityTotal = event.capacity;
      const nearFull = capacityTotal ? (capacityUsed ?? 0) / capacityTotal > 0.8 : false;

      sendEvent({
        type: "init",
        going: goingCount,
        interested: interestedCount,
        tickets: ticketCount,
        isLive: isHappeningNow,
        capacityUsed,
        capacityTotal,
        nearFull,
        status: event.status,
      });

      // Poll for updates every 5 seconds
      const interval = setInterval(async () => {
        try {
          const [going, interested, tickets] = await Promise.all([
            prisma.eventAttendance.count({ where: { eventId: id, type: "going" } }),
            prisma.eventAttendance.count({ where: { eventId: id, type: "interested" } }),
            prisma.ticket.count({ where: { eventId: id, status: { in: ["active", "used"] } } }),
          ]);

          const currentEvent = await prisma.event.findUnique({
            where: { id },
            select: { status: true, startDate: true, endDate: true, capacity: true },
          });

          if (!currentEvent) {
            clearInterval(interval);
            controller.close();
            return;
          }

          const now2 = new Date();
          const s = new Date(currentEvent.startDate);
          const e = currentEvent.endDate ? new Date(currentEvent.endDate) : null;
          const live = s <= now2 && (!e || e >= now2);
          const used = currentEvent.capacity ? tickets : null;
          const nf = currentEvent.capacity ? (used ?? 0) / currentEvent.capacity > 0.8 : false;

          sendEvent({
            type: "update",
            going,
            interested,
            tickets,
            isLive: live,
            capacityUsed: used,
            capacityTotal: currentEvent.capacity,
            nearFull: nf,
            status: currentEvent.status,
          });
        } catch {
          clearInterval(interval);
          controller.close();
        }
      }, 5000);

      // Send heartbeat every 30 seconds
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": heartbeat\n\n"));
        } catch {
          clearInterval(heartbeat);
          clearInterval(interval);
        }
      }, 30000);

      // Clean up on abort
      request.signal.addEventListener("abort", () => {
        clearInterval(interval);
        clearInterval(heartbeat);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
