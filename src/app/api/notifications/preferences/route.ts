import { getCurrentUser } from "@/lib/auth";
import { getUserPreferences, updatePreference } from "@/lib/notifications";
import type { NotificationChannel, NotificationCategory } from "@/lib/notifications";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Non autenticato." }, { status: 401 });
  }

  const preferences = await getUserPreferences(user.id);
  return Response.json({ preferences });
}

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Non autenticato." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      channel: NotificationChannel;
      category: NotificationCategory;
      enabled: boolean;
      frequency?: string;
    };

    const pref = await updatePreference(user.id, body.channel, body.category, body.enabled, body.frequency);
    return Response.json({ preference: pref });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore." },
      { status: 400 },
    );
  }
}
