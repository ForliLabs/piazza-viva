import { prisma } from "@/lib/db";

export type NotificationChannel = "email" | "push" | "in_app";
export type NotificationCategory = "events" | "tickets" | "social" | "digest" | "reminders";
export type NotificationType =
  | "event_reminder"
  | "ticket_confirmed"
  | "new_event"
  | "event_cancelled"
  | "comment"
  | "friend_going"
  | "near_full"
  | "organizer_update";

const typeToCategory: Record<NotificationType, NotificationCategory> = {
  event_reminder: "reminders",
  ticket_confirmed: "tickets",
  new_event: "events",
  event_cancelled: "events",
  comment: "social",
  friend_going: "social",
  near_full: "events",
  organizer_update: "events",
};

// Default preferences for new users
const DEFAULT_PREFERENCES: Array<{ channel: NotificationChannel; category: NotificationCategory; enabled: boolean; frequency: string }> = [
  { channel: "email", category: "tickets", enabled: true, frequency: "instant" },
  { channel: "email", category: "digest", enabled: true, frequency: "weekly" },
  { channel: "email", category: "reminders", enabled: true, frequency: "instant" },
  { channel: "in_app", category: "events", enabled: true, frequency: "instant" },
  { channel: "in_app", category: "tickets", enabled: true, frequency: "instant" },
  { channel: "in_app", category: "social", enabled: true, frequency: "instant" },
  { channel: "in_app", category: "reminders", enabled: true, frequency: "instant" },
  { channel: "push", category: "reminders", enabled: true, frequency: "instant" },
  { channel: "push", category: "tickets", enabled: true, frequency: "instant" },
];

export async function ensureDefaultPreferences(userId: string) {
  const existing = await prisma.notificationPreference.count({ where: { userId } });
  if (existing > 0) return;

  for (const pref of DEFAULT_PREFERENCES) {
    await prisma.notificationPreference.upsert({
      where: { userId_channel_category: { userId, channel: pref.channel, category: pref.category } },
      update: {},
      create: { ...pref, userId },
    });
  }
}

export async function getUserPreferences(userId: string) {
  await ensureDefaultPreferences(userId);
  return prisma.notificationPreference.findMany({ where: { userId } });
}

export async function updatePreference(
  userId: string,
  channel: NotificationChannel,
  category: NotificationCategory,
  enabled: boolean,
  frequency?: string,
) {
  return prisma.notificationPreference.upsert({
    where: { userId_channel_category: { userId, channel, category } },
    update: { enabled, frequency: frequency || "instant" },
    create: { userId, channel, category, enabled, frequency: frequency || "instant" },
  });
}

export async function notifyUser(
  userId: string,
  type: NotificationType,
  payload: { title: string; body: string; data?: Record<string, unknown> },
) {
  const category = typeToCategory[type];
  await ensureDefaultPreferences(userId);

  // Check user preferences for each channel
  const prefs = await prisma.notificationPreference.findMany({
    where: { userId, category, enabled: true },
  });

  const channels = prefs.map((p) => p.channel);

  // In-app notification (always create if enabled)
  if (channels.includes("in_app")) {
    await prisma.notification.create({
      data: {
        userId,
        type,
        title: payload.title,
        body: payload.body,
        data: payload.data ? JSON.stringify(payload.data) : null,
        channel: "in_app",
        sentAt: new Date(),
      },
    });
  }

  // Email notification
  if (channels.includes("email")) {
    try {
      const { sendEmail } = await import("@/lib/email");
      const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
      if (user?.email) {
        await sendEmail({
          to: user.email,
          subject: payload.title,
          html: `<p>${payload.body}</p><p style="font-size:12px;color:#999;margin-top:24px;">Per modificare le preferenze di notifica, visita il tuo profilo su PiazzaViva.</p>`,
        });
      }
    } catch (err) {
      console.error("[Notify] Email send error:", err);
    }
  }

  // Push notification (log for now, would use web-push in production)
  if (channels.includes("push")) {
    const subs = await prisma.pushSubscription.findMany({ where: { userId } });
    if (subs.length > 0) {
      console.log(`[Notify] Push to ${subs.length} subscriptions for user ${userId}: ${payload.title}`);
    }
  }
}

export async function getUnreadNotifications(userId: string, limit = 20) {
  return prisma.notification.findMany({
    where: { userId, read: false },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getAllNotifications(userId: string, limit = 50) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function markAsRead(notificationId: string, userId: string) {
  return prisma.notification.updateMany({
    where: { id: notificationId, userId },
    data: { read: true },
  });
}

export async function markAllAsRead(userId: string) {
  return prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });
}

export async function getUnreadCount(userId: string) {
  return prisma.notification.count({ where: { userId, read: false } });
}
