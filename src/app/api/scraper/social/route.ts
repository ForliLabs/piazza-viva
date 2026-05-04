import { getCurrentUser } from "@/lib/auth";
import { enqueueJob } from "@/lib/jobs";
import { getSocialSignals, ingestSocialSignal } from "@/lib/social-signals";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Accesso non autorizzato." }, { status: 403 });
  }

  const signals = await getSocialSignals();
  return Response.json({ signals });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Accesso non autorizzato." }, { status: 403 });
  }

  const body = (await request.json()) as {
    mode?: "queue" | "direct";
    sourceId?: string;
    platform?: string;
    channelName?: string;
    signalText?: string;
    sourceUrl?: string;
  };

  if (!body.signalText || !body.platform) {
    return Response.json({ error: "Segnale social incompleto." }, { status: 400 });
  }

  if (body.mode === "queue") {
    const job = await enqueueJob({
      type: "social_signal_ingest",
      payload: body as unknown as Record<string, unknown>,
    });
    return Response.json({ job }, { status: 202 });
  }

  const signal = await ingestSocialSignal({
    sourceId: body.sourceId,
    platform: body.platform,
    channelName: body.channelName,
    signalText: body.signalText,
    sourceUrl: body.sourceUrl,
  });

  return Response.json({ signal }, { status: 201 });
}
