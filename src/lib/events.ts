/**
 * @module events
 * Domain Event Bus — typed pub/sub for cross-feature integration.
 *
 * Provides a lightweight, in-process event system that decouples
 * business logic modules. Handlers are fire-and-forget with error
 * isolation — a failing handler never blocks the emitter.
 *
 * **Registered integrations (auto-wired on module load):**
 * - `ticket.paid` → Send confirmation email + notify organizer
 * - `ticket.created` → Check capacity (near-full warning)
 * - `attendance.created` → Notify followers (friend going)
 * - `event.created` → Notify category subscribers + social followers
 * - `event.cancelled` → Email all attendees
 *
 * @example
 * ```ts
 * import { emit } from "@/lib/events";
 * await emit("event.created", { eventId: "clx...", category: "musica" });
 * ```
 */

// Domain Event Bus — typed pub/sub for cross-feature integration
// Handlers are fire-and-forget with error isolation

/** Map of all domain event names to their payload types. */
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

/**
 * Register an event handler for a specific domain event.
 * Multiple handlers can be registered for the same event.
 * @param event - The domain event name to listen for.
 * @param handler - Async or sync function to call when the event fires.
 */
export function on<E extends DomainEvent>(event: E, handler: Handler<E>) {
  const list = handlers.get(event) || [];
  list.push(handler as Handler<DomainEvent>);
  handlers.set(event, list);
}

/**
 * Emit a domain event, invoking all registered handlers sequentially.
 * Each handler is wrapped in a try/catch — failures are logged but
 * never propagate to the caller.
 * @param event - The domain event name to emit.
 * @param payload - The typed payload for this event.
 */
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
      const { notifyUser } = await import("@/lib/notifications");
      const { prisma } = await import("@/lib/db");

      const event = await prisma.event.findUnique({
        where: { id: payload.eventId },
        include: { organizerUser: { select: { email: true, name: true } } },
      });
      if (!event) return;

      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it";

      const confirmationSent = await sendTicketConfirmation({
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

      if (!confirmationSent && payload.userId) {
        await notifyUser(payload.userId, "ticket_confirmed", {
          title: `Biglietto confermato per ${event.title}`,
          body: `Il tuo biglietto è pronto. Trovi tutti i dettagli nella pagina dell'evento.`,
          data: { eventId: event.id, ticketId: payload.ticketId },
        });
      }

      // Notify organizer if linked
      if (event.organizerUser?.email) {
        const organizerNotified = await sendOrganizerNotification({
          to: event.organizerUser.email,
          organizerName: event.organizerUser.name || event.organizer,
          eventTitle: event.title,
          ticketName: payload.name,
          ticketType: payload.type,
          ticketPrice: payload.price,
        });

        if (!organizerNotified && event.organizerId) {
          await notifyUser(event.organizerId, "organizer_update", {
            title: `Nuovo biglietto per ${event.title}`,
            body: `${payload.name} ha completato l'acquisto di un biglietto ${payload.type}.`,
            data: { eventId: event.id, ticketId: payload.ticketId },
          });
        }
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

  // attendance.created → log for SSE consumers and notify followers
  on("attendance.created", async (payload) => {
    console.log(`[EventBus] Attendance created: user=${payload.userId} event=${payload.eventId} type=${payload.type}`);
    try {
      const { prisma } = await import("@/lib/db");
      const { notifyUser } = await import("@/lib/notifications");

      const attendance = await prisma.eventAttendance.findUnique({
        where: { userId_eventId: { userId: payload.userId, eventId: payload.eventId } },
        include: { user: { select: { name: true } }, event: { select: { id: true, title: true } } },
      });
      if (!attendance?.visible || payload.type !== "going") return;

      const followers = await prisma.follow.findMany({
        where: { targetType: "user", targetId: payload.userId },
        select: { followerId: true },
      });

      for (const follower of followers) {
        await notifyUser(follower.followerId, "friend_going", {
          title: `${attendance.user.name || "Un amico"} sta andando a un evento`,
          body: attendance.event.title,
          data: { eventId: attendance.event.id, friendId: payload.userId },
        });
      }
    } catch (err) {
      console.error("[EventBus] attendance.created social error:", err);
    }
  });

  // event.cancelled → email all attendees
  on("event.cancelled", async (payload) => {
    try {
      const { sendEmail } = await import("@/lib/email");
      const { prisma } = await import("@/lib/db");

      const { notifyUser } = await import("@/lib/notifications");

      const attendees = await prisma.eventAttendance.findMany({
        where: { eventId: payload.eventId },
        include: { user: { select: { id: true, email: true, name: true } } },
      });

      for (const att of attendees) {
        const delivered = await sendEmail({
          to: att.user.email,
          subject: `⚠️ Evento cancellato: ${payload.title}`,
          html: `<p>Ciao ${att.user.name || ""},</p><p>L'evento <strong>${payload.title}</strong> è stato cancellato. Ci scusiamo per il disagio.</p><p>— PiazzaViva</p>`,
        });

        if (!delivered) {
          await notifyUser(att.user.id, "event_cancelled", {
            title: `Evento cancellato: ${payload.title}`,
            body: "Abbiamo aggiornato lo stato dell'evento. Controlla l'app per i dettagli.",
            data: { eventId: payload.eventId },
          });
        }
      }
    } catch (err) {
      console.error("[EventBus] event.cancelled handler error:", err);
    }
  });

  // event.created → notify category subscribers and social graph followers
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
        select: { id: true, title: true, organizerId: true, venueId: true, venue: true },
      });

      for (const user of users) {
        await notifyUser(user.id, "new_event", {
          title: "Nuovo evento nella tua categoria!",
          body: event?.title || "Un nuovo evento è stato pubblicato.",
          data: { eventId: payload.eventId },
        });
      }

      if (!event) return;

      const followTargets = await prisma.follow.findMany({
        where: {
          OR: [
            event.organizerId ? { targetType: "organizer", targetId: event.organizerId } : undefined,
            event.venueId ? { targetType: "venue", targetId: event.venueId } : undefined,
          ].filter(Boolean) as Array<{ targetType: string; targetId: string }>,
        },
        select: { followerId: true },
      });

      for (const follower of followTargets) {
        await notifyUser(follower.followerId, "new_event", {
          title: "Nuovo evento dal tuo network locale",
          body: `${event.title} · ${event.venue}`,
          data: { eventId: event.id },
        });
      }
    } catch (err) {
      console.error("[EventBus] event.created notification error:", err);
    }
  });
}

// Auto-register on module load
registerIntegrations();
