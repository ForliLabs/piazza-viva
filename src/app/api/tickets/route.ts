import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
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

      const event = await prisma.event.findUnique({
        where: { id: body.eventId },
        select: { price: true },
      });
      if (!event) {
        return Response.json({ error: "Evento non trovato." }, { status: 404 });
      }
      if ((event.price ?? 0) > 0) {
        return Response.json({ error: "Per gli eventi a pagamento usa il checkout dedicato." }, { status: 400 });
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
      if (!user) {
        return Response.json({ error: "Accedi come organizzatore per fare il check-in." }, { status: 401 });
      }
      if (!body.qrCode) {
        return Response.json({ error: "Codice QR mancante." }, { status: 400 });
      }
      const existingTicket = await getTicketByQR(body.qrCode);
      if (!existingTicket) {
        return Response.json({ error: "Biglietto non trovato." }, { status: 404 });
      }
      const isOrganizer = user.role === "organizer" || user.role === "admin";
      const canManageTicket = user.role === "admin" || existingTicket.event.organizerId === user.id;
      if (!isOrganizer || !canManageTicket) {
        return Response.json({ error: "Non autorizzato al check-in per questo evento." }, { status: 403 });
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
    if (!user) {
      return Response.json({ error: "Accedi per consultare i biglietti." }, { status: 401 });
    }

    const ticket = await getTicketByQR(qrCode);
    if (!ticket) {
      return Response.json({ error: "Biglietto non trovato." }, { status: 404 });
    }

    const isOrganizer = user.role === "organizer" || user.role === "admin";
    const canManageTicket = user.role === "admin" || ticket.event.organizerId === user.id;
    if (!isOrganizer || !canManageTicket) {
      return Response.json({ error: "Non autorizzato a visualizzare questo biglietto." }, { status: 403 });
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
