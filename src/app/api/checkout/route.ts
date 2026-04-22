import { getCurrentUser } from "@/lib/auth";
import { createTicket } from "@/lib/tickets";
import { createCheckoutSession, isStripeConfigured } from "@/lib/stripe";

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

    const user = await getCurrentUser();

    // Create ticket in pending state
    const ticket = await createTicket({
      eventId: body.eventId,
      userId: user?.id,
      name: body.name,
      email: body.email,
      type: body.type,
      price: body.price,
    });

    const stripeEnabled = await isStripeConfigured();

    if (body.price > 0 && stripeEnabled) {
      const origin = request.headers.get("origin") || "http://localhost:3000";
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
    }

    // Free event — ticket is immediately active
    return Response.json({ ticket, ticketId: ticket.id });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore durante il checkout." },
      { status: 400 },
    );
  }
}
