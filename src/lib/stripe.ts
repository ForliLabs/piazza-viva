import { prisma } from "@/lib/db";

// Stripe integration for paid event ticketing
// Uses Stripe Checkout Sessions for payment processing
// Requires STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET env vars

type StripeClient = {
  checkout: {
    sessions: {
      create: (params: Record<string, unknown>) => Promise<{ id: string; url: string | null }>;
    };
  };
  webhooks: {
    constructEvent: (payload: string, signature: string, secret: string) => {
      type: string;
      data: { object: { metadata?: Record<string, string>; payment_intent?: string } };
    };
  };
  refunds: {
    create: (params: { payment_intent: string }) => Promise<unknown>;
  };
};

let stripe: StripeClient | null = null;

async function getStripe(): Promise<StripeClient | null> {
  if (stripe) return stripe;
  if (!process.env.STRIPE_SECRET_KEY) return null;

  try {
    // Dynamic import - stripe is an optional dependency
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = await (Function('return import("stripe")')() as Promise<{ default: new (key: string, opts: Record<string, unknown>) => StripeClient }>);
    stripe = new mod.default(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-06-30.basil",
    });
    return stripe;
  } catch {
    return null;
  }
}

export async function isStripeConfigured(): Promise<boolean> {
  return !!process.env.STRIPE_SECRET_KEY;
}

export type CreateCheckoutParams = {
  eventId: string;
  eventTitle: string;
  ticketId: string;
  price: number;
  customerEmail: string;
  customerName: string;
  ticketType: string;
  successUrl: string;
  cancelUrl: string;
};

export async function createCheckoutSession(params: CreateCheckoutParams) {
  const stripeClient = await getStripe();
  if (!stripeClient) {
    throw new Error("Stripe non è configurato. Contatta l'amministratore.");
  }

  const session = await stripeClient.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "payment",
    customer_email: params.customerEmail,
    line_items: [
      {
        price_data: {
          currency: "eur",
          unit_amount: Math.round(params.price * 100),
          product_data: {
            name: params.eventTitle,
            description: `Biglietto ${params.ticketType} — ${params.customerName}`,
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      ticketId: params.ticketId,
      eventId: params.eventId,
    },
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
  });

  // Store the Stripe session ID on the ticket
  await prisma.ticket.update({
    where: { id: params.ticketId },
    data: {
      status: "pending_payment",
    },
  });

  return { sessionId: session.id, url: session.url };
}

export async function handleWebhookEvent(payload: string, signature: string) {
  const stripeClient = await getStripe();
  if (!stripeClient) throw new Error("Stripe not configured");

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) throw new Error("Webhook secret not configured");

  const event = stripeClient.webhooks.constructEvent(payload, signature, webhookSecret);

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const ticketId = session.metadata?.ticketId;
      const paymentId = session.payment_intent as string;

      if (ticketId) {
        await prisma.ticket.update({
          where: { id: ticketId },
          data: {
            status: "active",
          },
        });

        // Store payment reference on the event for the ticket
        const ticket = await prisma.ticket.findUnique({
          where: { id: ticketId },
          select: { eventId: true, email: true, name: true, type: true, price: true, qrCode: true, userId: true },
        });
        if (ticket) {
          await prisma.event.update({
            where: { id: ticket.eventId },
            data: { stripePaymentId: paymentId },
          });

          // Emit domain event for integration layer
          const { emit } = await import("@/lib/events");
          await emit("ticket.paid", {
            ticketId,
            eventId: ticket.eventId,
            userId: ticket.userId || undefined,
            email: ticket.email,
            name: ticket.name,
            qrCode: ticket.qrCode,
            price: ticket.price,
            type: ticket.type,
          });
        }
      }
      break;
    }

    case "checkout.session.expired": {
      const session = event.data.object;
      const ticketId = session.metadata?.ticketId;
      if (ticketId) {
        await prisma.ticket.update({
          where: { id: ticketId },
          data: { status: "cancelled" },
        });
      }
      break;
    }
  }

  return { received: true };
}

export async function createRefund(ticketId: string) {
  const stripeClient = await getStripe();
  if (!stripeClient) throw new Error("Stripe non è configurato.");

  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: { event: true },
  });

  if (!ticket) throw new Error("Biglietto non trovato.");
  if (ticket.checkedIn) throw new Error("Biglietto già utilizzato, rimborso non possibile.");

  if (ticket.event.stripePaymentId) {
    await stripeClient.refunds.create({
      payment_intent: ticket.event.stripePaymentId,
    });
  }

  await prisma.ticket.update({
    where: { id: ticketId },
    data: { status: "refunded" },
  });

  return { refunded: true };
}
