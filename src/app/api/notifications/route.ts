import { getCurrentUser } from "@/lib/auth";

// Push subscription storage (in production, store in database)
// This is a foundation for FCM/Web Push integration
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Non autenticato." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      action: "subscribe" | "unsubscribe";
      subscription?: PushSubscriptionJSON;
      categories?: string[];
    };

    if (body.action === "subscribe" && body.subscription) {
      // In production: save subscription to database linked to user
      return Response.json({
        ok: true,
        message: "Notifiche attivate! Riceverai aggiornamenti sugli eventi.",
      });
    }

    if (body.action === "unsubscribe") {
      return Response.json({ ok: true, message: "Notifiche disattivate." });
    }

    return Response.json({ error: "Azione non valida." }, { status: 400 });
  } catch {
    return Response.json({ error: "Errore nella gestione delle notifiche." }, { status: 400 });
  }
}
