/**
 * @module tickets
 * QR code ticketing and check-in system for PiazzaViva.
 *
 * Generates unique QR codes (format: `PV-{timestamp}-{random}`),
 * enforces event capacity limits, and supports three ticket types:
 * - `general` — full price
 * - `student` — 20% discount
 * - `group` — full price (multiple attendees)
 *
 * @example
 * ```ts
 * import { createTicket, checkInTicket } from "@/lib/tickets";
 *
 * const ticket = await createTicket({
 *   eventId: "clx...",
 *   name: "Mario Rossi",
 *   email: "mario@example.com",
 *   type: "student",
 * });
 *
 * await checkInTicket(ticket.qrCode);
 * ```
 */

import { prisma } from "@/lib/db";
import crypto from "crypto";

/** Valid ticket types with associated pricing rules. */
export type TicketType = "general" | "student" | "group";

export function calculateTicketPrice(basePrice: number | null | undefined, type: TicketType = "general") {
  const normalizedBasePrice = basePrice ?? 0;
  if (type === "student" && normalizedBasePrice > 0) {
    return Math.round(normalizedBasePrice * 0.8 * 100) / 100;
  }
  return normalizedBasePrice;
}

/**
 * Generate a unique QR code string for a ticket.
 * Format: `PV-{base36 timestamp}-{8 hex chars}`
 * @returns A unique QR code identifier.
 */
function generateQRCode(): string {
  return `PV-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

/**
 * Create a ticket for an event.
 *
 * - Checks event capacity and throws if sold out.
 * - Applies 20% discount for student tickets.
 * - Generates a unique QR code.
 *
 * @param params - Ticket creation parameters.
 * @returns The created ticket record (including `qrCode`).
 * @throws {Error} If event not found or at capacity.
 */
export async function createTicket(params: {
  eventId: string;
  userId?: string;
  name: string;
  email: string;
  type?: TicketType;
  price?: number;
}) {
  const event = await prisma.event.findUnique({ where: { id: params.eventId } });
  if (!event) throw new Error("Evento non trovato.");

  // Check capacity
  if (event.capacity) {
    const ticketCount = await prisma.ticket.count({
      where: { eventId: params.eventId, status: { in: ["active", "used"] } },
    });
    if (ticketCount >= event.capacity) {
      throw new Error("Evento al completo. Nessun posto disponibile.");
    }
  }

  const ticketPrice = params.price ?? calculateTicketPrice(event.price, params.type);

  const qrCode = generateQRCode();

  const ticket = await prisma.ticket.create({
    data: {
      eventId: params.eventId,
      userId: params.userId || null,
      name: params.name,
      email: params.email,
      type: params.type || "general",
      qrCode,
      price: ticketPrice || null,
    },
  });

  return ticket;
}

/**
 * Look up a ticket by its QR code, including event and user details.
 * @param qrCode - The ticket's unique QR code string.
 * @returns The ticket with related event and user, or `null`.
 */
export async function getTicketByQR(qrCode: string) {
  return prisma.ticket.findUnique({
    where: { qrCode },
    include: { event: true, user: true },
  });
}

/**
 * Check in a ticket by QR code. Sets `checkedIn = true` and `status = "used"`.
 * @param qrCode - The ticket's unique QR code string.
 * @returns The updated ticket record.
 * @throws {Error} If ticket not found, cancelled, or already used.
 */
export async function checkInTicket(qrCode: string) {
  const ticket = await prisma.ticket.findUnique({ where: { qrCode } });
  if (!ticket) throw new Error("Biglietto non trovato.");
  if (ticket.status === "cancelled") throw new Error("Biglietto cancellato.");
  if (ticket.checkedIn) throw new Error("Biglietto già utilizzato.");

  return prisma.ticket.update({
    where: { qrCode },
    data: { checkedIn: true, checkedAt: new Date(), status: "used" },
  });
}

/**
 * Cancel a ticket. Validates ownership if `userId` is provided.
 * Cannot cancel a ticket that has already been checked in.
 * @param ticketId - The ticket's ID.
 * @param userId - Optional user ID for authorization check.
 * @returns The updated ticket record.
 * @throws {Error} If ticket not found, not authorized, or already used.
 */
export async function cancelTicket(ticketId: string, userId?: string) {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) throw new Error("Biglietto non trovato.");
  if (userId && ticket.userId !== userId) throw new Error("Non autorizzato.");
  if (ticket.checkedIn) throw new Error("Biglietto già utilizzato.");

  return prisma.ticket.update({
    where: { id: ticketId },
    data: { status: "cancelled" },
  });
}

export async function getEventTickets(eventId: string) {
  return prisma.ticket.findMany({
    where: { eventId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getUserTickets(userId: string) {
  return prisma.ticket.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Get ticket statistics for an event (total, active, used, cancelled, revenue).
 * @param eventId - The event's ID.
 * @returns Aggregate ticket stats including revenue.
 */
export async function getEventTicketStats(eventId: string) {
  const [total, active, used, cancelled] = await Promise.all([
    prisma.ticket.count({ where: { eventId } }),
    prisma.ticket.count({ where: { eventId, status: "active" } }),
    prisma.ticket.count({ where: { eventId, status: "used" } }),
    prisma.ticket.count({ where: { eventId, status: "cancelled" } }),
  ]);

  const revenue = await prisma.ticket.aggregate({
    where: { eventId, status: { in: ["active", "used"] } },
    _sum: { price: true },
  });

  return { total, active, used, cancelled, revenue: revenue._sum.price || 0 };
}
