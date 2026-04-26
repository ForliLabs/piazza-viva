// Domain Event Bus — typed pub/sub for cross-feature integration
// Handlers are fire-and-forget with error isolation

type DomainEventMap = {
  "ticket.created": { ticketId: string; eventId: string; userId?: string; email: string; name: string; price: number | null; type: string };
  "ticket.paid": { ticketId: string; eventId: string; userId?: string; email: string; name: string; qrCode: string; price: number | null; type: string };
  "ticket.cancelled": { ticketId: string; eventId: string; userId?: string };
  "attendance.created": { userId: string; eventId: string; type: "going" | "interested" };
  "attendance.removed": { userId: string; eventId: string };
  "event.created": { eventId: string; category: string; organizerId?: string };
  "event.updated": { eventId: string };
  "event.cancelled": { eventId: string; title: string };
  "comment.created": { commentId: string; eventId: string; userId: string };
  "recommendation.ready": { userId: string };
};

export type DomainEvent = keyof DomainEventMap;
export type DomainEventPayload<E extends DomainEvent> = DomainEventMap[E];

type Handler<E extends DomainEvent> = (payload: DomainEventPayload<E>) => Promise<void> | void;

const handlers: Map<DomainEvent, Handler<DomainEvent>[]> = new Map();

export function on<E extends DomainEvent>(event: E, handler: Handler<E>) {
  const list = handlers.get(event) || [];
  list.push(handler as Handler<DomainEvent>);
  handlers.set(event, list);
}

export async function emit<E extends DomainEvent>(event: E, payload: DomainEventPayload<E>) {
  const list = handlers.get(event) || [];
  for (const handler of list) {
    try {
      await handler(payload);
    } catch (error) {
      console.error(`[EventBus] Handler error for ${event}:`, error);
    }
  }
}

// ── Wire integrations ───────────────────────────────────────────────────

function registerIntegrations() {
  // ticket.paid → send confirmation email + notify organizer
  on("ticket.paid", async (payload) => {
    try {
      const { sendTicketConfirmation, sendOrganizerNotification } = await import("@/lib/email");
      const { prisma } = await import("@/lib/db");

      const event = await prisma.event.findUnique({
        where: { id: payload.eventId },
        include: { organizerUser: { select: { email: true, name: true } } },
      });
      if (!event) return;

      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it";

      await sendTicketConfirmation({
        to: payload.email,
        name: payload.name,
        eventTitle: event.title,
        eventDate: event.startDate.toLocaleDateString("it-IT", {
          weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
        }),
        eventVenue: event.venue,
        qrCode: payload.qrCode,
        price: payload.price,
        ticketType: payload.type,
        eventUrl: `${baseUrl}/events/${event.id}`,
      });

      // Notify organizer if linked
      if (event.organizerUser?.email) {
        await sendOrganizerNotification({
          to: event.organizerUser.email,
          organizerName: event.organizerUser.name || event.organizer,
          eventTitle: event.title,
          ticketName: payload.name,
          ticketType: payload.type,
          ticketPrice: payload.price,
        });
      }
    } catch (err) {
      console.error("[EventBus] ticket.paid handler error:", err);
    }
  });

  // ticket.created → check capacity and broadcast near-full via SSE
  on("ticket.created", async (payload) => {
    try {
      const { prisma } = await import("@/lib/db");
      const event = await prisma.event.findUnique({ where: { id: payload.eventId } });
      if (!event?.capacity) return;

      const ticketCount = await prisma.ticket.count({
        where: { eventId: payload.eventId, status: { in: ["active", "used", "pending_payment"] } },
      });

      const pct = ticketCount / event.capacity;
      if (pct >= 0.8) {
        console.log(`[EventBus] Event ${payload.eventId} is ${Math.round(pct * 100)}% full`);
      }
    } catch (err) {
      console.error("[EventBus] ticket.created handler error:", err);
    }
  });

  // attendance.created → log for SSE consumers to pick up
  on("attendance.created", async (payload) => {
    console.log(`[EventBus] Attendance created: user=${payload.userId} event=${payload.eventId} type=${payload.type}`);
  });

  // event.cancelled → email all attendees
  on("event.cancelled", async (payload) => {
    try {
      const { sendEmail } = await import("@/lib/email");
      const { prisma } = await import("@/lib/db");

      const attendees = await prisma.eventAttendance.findMany({
        where: { eventId: payload.eventId },
        include: { user: { select: { email: true, name: true } } },
      });

      for (const att of attendees) {
        await sendEmail({
          to: att.user.email,
          subject: `⚠️ Evento cancellato: ${payload.title}`,
          html: `<p>Ciao ${att.user.name || ""},</p><p>L'evento <strong>${payload.title}</strong> è stato cancellato. Ci scusiamo per il disagio.</p><p>— PiazzaViva</p>`,
        });
      }
    } catch (err) {
      console.error("[EventBus] event.cancelled handler error:", err);
    }
  });

  // event.created → log for recommendation refresh + notify interested users
  on("event.created", async (payload) => {
    console.log(`[EventBus] New event created: ${payload.eventId} (${payload.category})`);
    try {
      const { prisma } = await import("@/lib/db");
      const { notifyUser } = await import("@/lib/notifications");

      // Find users interested in this category
      const users = await prisma.user.findMany({
        where: { interests: { contains: payload.category } },
        select: { id: true },
        take: 50,
      });

      const event = await prisma.event.findUnique({
        where: { id: payload.eventId },
        select: { title: true },
      });

      for (const user of users) {
        await notifyUser(user.id, "new_event", {
          title: "Nuovo evento nella tua categoria!",
          body: event?.title || "Un nuovo evento è stato pubblicato.",
          data: { eventId: payload.eventId },
        });
      }
    } catch (err) {
      console.error("[EventBus] event.created notification error:", err);
    }
  });
}

// Auto-register on module load
registerIntegrations();
