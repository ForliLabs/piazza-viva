import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { emit } from "@/lib/events";
import { checkRateLimit, getClientIP, RATE_LIMITS, rateLimitResponse } from "@/lib/security";
import { createCheckoutSession, isStripeConfigured } from "@/lib/stripe";
import { calculateTicketPrice, createTicket } from "@/lib/tickets";
import { validateCheckoutInput } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const rateLimit = checkRateLimit(`checkout:${getClientIP(request)}`, RATE_LIMITS.payment);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit);
    }

    const body = (await request.json()) as Record<string, unknown>;
    const validation = validateCheckoutInput(body);
    if (!validation.success) {
      return Response.json({ error: validation.error }, { status: 400 });
    }

    const event = await prisma.event.findUnique({
      where: { id: validation.data.eventId },
      select: { id: true, title: true, price: true },
    });
    if (!event) {
      return Response.json({ error: "Evento non trovato." }, { status: 404 });
    }

    const authoritativePrice = calculateTicketPrice(event.price, validation.data.type);
    if (Math.abs(validation.data.price - authoritativePrice) > 0.01) {
      return Response.json({ error: "Prezzo non valido." }, { status: 400 });
    }

    const stripeEnabled = await isStripeConfigured();
    if (authoritativePrice > 0 && !stripeEnabled) {
      return Response.json(
        { error: "I pagamenti online non sono disponibili al momento per gli eventi a pagamento." },
        { status: 503 },
      );
    }

    const user = await getCurrentUser();
    const ticket = await createTicket({
      eventId: event.id,
      userId: user?.id,
      name: validation.data.name,
      email: validation.data.email,
      type: validation.data.type,
      price: authoritativePrice,
    });

    await emit("ticket.created", {
      ticketId: ticket.id,
      eventId: ticket.eventId,
      userId: ticket.userId || undefined,
      email: ticket.email,
      name: ticket.name,
      price: ticket.price,
      type: ticket.type,
    });

    if (authoritativePrice > 0) {
      const origin = request.headers.get("origin") || "http://localhost:3000";

      try {
        const { url } = await createCheckoutSession({
          eventId: event.id,
          eventTitle: event.title || validation.data.eventTitle,
          ticketId: ticket.id,
          price: authoritativePrice,
          customerEmail: validation.data.email,
          customerName: validation.data.name,
          ticketType: validation.data.type,
          successUrl: `${origin}/events/${event.id}?payment=success&ticket=${ticket.id}`,
          cancelUrl: `${origin}/events/${event.id}?payment=cancelled`,
        });

        return Response.json({ checkoutUrl: url, ticketId: ticket.id });
      } catch (error) {
        await prisma.ticket.update({ where: { id: ticket.id }, data: { status: "cancelled" } });
        throw error;
      }
    }

    await emit("ticket.paid", {
      ticketId: ticket.id,
      eventId: ticket.eventId,
      userId: ticket.userId || undefined,
      email: ticket.email,
      name: ticket.name,
      qrCode: ticket.qrCode,
      price: ticket.price,
      type: ticket.type,
    });

    return Response.json({ ticket, ticketId: ticket.id });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore durante il checkout." },
      { status: 400 },
    );
  }
}
