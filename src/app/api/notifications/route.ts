import { getCurrentUser } from "@/lib/auth";
import { getAllNotifications, markAsRead, markAllAsRead, getUnreadCount } from "@/lib/notifications";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Non autenticato." }, { status: 401 });
  }

  const [notifications, unreadCount] = await Promise.all([
    getAllNotifications(user.id, 50),
    getUnreadCount(user.id),
  ]);

  return Response.json({ notifications, unreadCount });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Non autenticato." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      action: "subscribe" | "unsubscribe" | "mark_read" | "mark_all_read";
      subscription?: { endpoint: string; keys: { p256dh: string; auth: string } };
      notificationId?: string;
    };

    if (body.action === "subscribe" && body.subscription) {
      await prisma.pushSubscription.upsert({
        where: { endpoint: body.subscription.endpoint },
        update: { p256dh: body.subscription.keys.p256dh, auth: body.subscription.keys.auth },
        create: {
          userId: user.id,
          endpoint: body.subscription.endpoint,
          p256dh: body.subscription.keys.p256dh,
          auth: body.subscription.keys.auth,
        },
      });
      return Response.json({ ok: true, message: "Notifiche attivate!" });
    }

    if (body.action === "unsubscribe") {
      await prisma.pushSubscription.deleteMany({ where: { userId: user.id } });
      return Response.json({ ok: true, message: "Notifiche disattivate." });
    }

    if (body.action === "mark_read" && body.notificationId) {
      await markAsRead(body.notificationId, user.id);
      return Response.json({ ok: true });
    }

    if (body.action === "mark_all_read") {
      await markAllAsRead(user.id);
      return Response.json({ ok: true });
    }

    return Response.json({ error: "Azione non valida." }, { status: 400 });
  } catch {
    return Response.json({ error: "Errore nella gestione delle notifiche." }, { status: 400 });
  }
}
