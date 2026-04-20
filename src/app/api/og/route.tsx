import { ImageResponse } from "next/og";
import { getEventById, getCategoryMeta } from "@/lib/data";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("id");

  if (!eventId) {
    return new ImageResponse(
      (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: "1200px",
            height: "630px",
            background: "linear-gradient(135deg, #18181b 0%, #3f3f46 100%)",
            color: "white",
            fontFamily: "system-ui",
          }}
        >
          <div style={{ fontSize: 72, fontWeight: 700 }}>PiazzaViva</div>
          <div style={{ fontSize: 28, marginTop: 16, opacity: 0.8 }}>
            Gli eventi di Forlì, in tempo reale
          </div>
        </div>
      ),
      { width: 1200, height: 630 },
    );
  }

  const event = await getEventById(eventId);
  if (!event) {
    return new Response("Event not found", { status: 404 });
  }

  const meta = getCategoryMeta(event.category);
  const gradientMap: Record<string, string> = {
    cultura: "linear-gradient(135deg, #f59e0b, #f97316, #f43f5e)",
    musica: "linear-gradient(135deg, #d946ef, #8b5cf6, #6366f1)",
    cibo: "linear-gradient(135deg, #f97316, #f59e0b, #facc15)",
    sport: "linear-gradient(135deg, #10b981, #84cc16, #14b8a6)",
    universita: "linear-gradient(135deg, #0ea5e9, #06b6d4, #3b82f6)",
    famiglia: "linear-gradient(135deg, #f43f5e, #ec4899, #f97316)",
    tradizione: "linear-gradient(135deg, #ef4444, #f97316, #f59e0b)",
    social: "linear-gradient(135deg, #44403c, #78716c, #71717a)",
  };

  const dateStr = new Date(event.startDate).toLocaleDateString("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "1200px",
          height: "630px",
          background: gradientMap[event.category] || gradientMap.cultura,
          color: "white",
          fontFamily: "system-ui",
          padding: "60px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              background: "rgba(255,255,255,0.2)",
              borderRadius: 24,
              padding: "6px 18px",
              fontSize: 18,
              fontWeight: 600,
            }}
          >
            {meta.label}
          </div>
          <div
            style={{
              background: "rgba(255,255,255,0.15)",
              borderRadius: 24,
              padding: "6px 18px",
              fontSize: 18,
              fontWeight: 600,
            }}
          >
            PiazzaViva
          </div>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.2, maxWidth: 900 }}>
            {event.title}
          </div>
          <div style={{ fontSize: 28, marginTop: 24, opacity: 0.9 }}>
            {event.venue} · {event.city}
          </div>
          <div style={{ fontSize: 24, marginTop: 8, opacity: 0.8 }}>
            {dateStr}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ fontSize: 20, opacity: 0.7 }}>piazzaviva.it</div>
          <div
            style={{
              background: "rgba(255,255,255,0.25)",
              borderRadius: 20,
              padding: "8px 20px",
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            {event.price === null ? "Gratis" : `€${event.price}`}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
