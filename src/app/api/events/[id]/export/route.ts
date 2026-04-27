import { getCurrentUser } from "@/lib/auth";
import { getEventById } from "@/lib/data";
import { getEventTickets } from "@/lib/tickets";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Non autorizzato." }, { status: 401 });
  }

  const { id } = await params;
  const event = await getEventById(id);
  if (!event) {
    return Response.json({ error: "Evento non trovato." }, { status: 404 });
  }

  if (event.organizerId !== user.id && user.role !== "admin") {
    return Response.json({ error: "Non autorizzato." }, { status: 403 });
  }

  try {
    const tickets = await getEventTickets(id);

    // Generate CSV
    const headers = ["Nome", "Email", "Tipo", "Stato", "Check-in", "Prezzo", "Data"];
    const rows = tickets.map((t) => [
      t.name,
      t.email,
      t.type,
      t.status,
      t.checkedIn ? "Sì" : "No",
      t.price ? `€${t.price}` : "Gratis",
      new Date(t.createdAt).toLocaleDateString("it-IT"),
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="partecipanti-${id}.csv"`,
      },
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore nell'export." },
      { status: 400 },
    );
  }
}
