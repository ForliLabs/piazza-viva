import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { emit } from "@/lib/events";
import { createCheckoutSession, isStripeConfigured } from "@/lib/stripe";
import { createTicket } from "@/lib/tickets";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      eventId: string;
      eventTitle: string;
      name: string;
      email: string;
      type?: "general" | "student" | "group";
      price: number;
    };

    if (!body.eventId || !body.name || !body.email) {
      return Response.json({ error: "Dati mancanti." }, { status: 400 });
    }

    const stripeEnabled = await isStripeConfigured();
    if (body.price > 0 && !stripeEnabled) {
      return Response.json(
        { error: "I pagamenti online non sono disponibili al momento per gli eventi a pagamento." },
        { status: 503 },
      );
    }

    const user = await getCurrentUser();
    const ticket = await createTicket({
      eventId: body.eventId,
      userId: user?.id,
      name: body.name,
      email: body.email,
      type: body.type,
      price: body.price,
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

    if (body.price > 0) {
      const origin = request.headers.get("origin") || "http://localhost:3000";

      try {
        const { url } = await createCheckoutSession({
          eventId: body.eventId,
          eventTitle: body.eventTitle,
          ticketId: ticket.id,
          price: body.price,
          customerEmail: body.email,
          customerName: body.name,
          ticketType: body.type || "general",
          successUrl: `${origin}/events/${body.eventId}?payment=success&ticket=${ticket.id}`,
          cancelUrl: `${origin}/events/${body.eventId}?payment=cancelled`,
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
