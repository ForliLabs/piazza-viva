import { prisma } from "@/lib/db";
import crypto from "crypto";

export type TicketType = "general" | "student" | "group";

function generateQRCode(): string {
  return `PV-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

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

  // Calculate price with student discount
  let ticketPrice = params.price ?? event.price ?? 0;
  if (params.type === "student" && ticketPrice > 0) {
    ticketPrice = Math.round(ticketPrice * 0.8 * 100) / 100; // 20% student discount
  }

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

export async function getTicketByQR(qrCode: string) {
  return prisma.ticket.findUnique({
    where: { qrCode },
    include: { event: true, user: true },
  });
}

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
