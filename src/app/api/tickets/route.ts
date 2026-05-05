import { getCurrentUser } from "@/lib/auth";
import { emit } from "@/lib/events";
import {
  cancelTicket,
  checkInTicket,
  createTicket,
  getTicketByQR,
  getUserTickets,
} from "@/lib/tickets";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action: "create" | "checkin" | "cancel";
      eventId?: string;
      name?: string;
      email?: string;
      type?: "general" | "student" | "group";
      qrCode?: string;
      ticketId?: string;
    };

    const user = await getCurrentUser();

    if (body.action === "create") {
      if (!body.eventId || !body.name || !body.email) {
        return Response.json({ error: "Dati mancanti." }, { status: 400 });
      }

      const ticket = await createTicket({
        eventId: body.eventId,
        userId: user?.id,
        name: body.name,
        email: body.email,
        type: body.type,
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

      return Response.json({ ticket }, { status: 201 });
    }

    if (body.action === "checkin") {
      if (!body.qrCode) {
        return Response.json({ error: "Codice QR mancante." }, { status: 400 });
      }
      const ticket = await checkInTicket(body.qrCode);
      return Response.json({ ticket });
    }

    if (body.action === "cancel") {
      if (!body.ticketId) {
        return Response.json({ error: "ID biglietto mancante." }, { status: 400 });
      }
      const ticket = await cancelTicket(body.ticketId, user?.id);
      return Response.json({ ticket });
    }

    return Response.json({ error: "Azione non valida." }, { status: 400 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore." },
      { status: 400 },
    );
  }
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  const { searchParams } = new URL(request.url);
  const qrCode = searchParams.get("qr");

  // Look up ticket by QR code (for check-in scanning)
  if (qrCode) {
    const ticket = await getTicketByQR(qrCode);
    if (!ticket) {
      return Response.json({ error: "Biglietto non trovato." }, { status: 404 });
    }
    return Response.json({ ticket });
  }

  // Get user's tickets
  if (!user) {
    return Response.json({ error: "Non autenticato." }, { status: 401 });
  }

  const tickets = await getUserTickets(user.id);
  return Response.json({ tickets });
}
