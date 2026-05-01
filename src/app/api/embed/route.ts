// Embed widget API — returns HTML for iframe embedding
// No API key required (public widget)

import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city") || "Forlì";
  const category = searchParams.get("category") || undefined;
  const organizerId = searchParams.get("organizer") || undefined;
  const limit = Math.min(parseInt(searchParams.get("limit") || "5"), 20);
  const theme = searchParams.get("theme") || "light";

  const where: Record<string, unknown> = {
    status: "published",
    city,
    startDate: { gte: new Date() },
  };
  if (category) where.category = category;
  if (organizerId) where.organizerId = organizerId;

  const events = await prisma.event.findMany({
    where,
    orderBy: { startDate: "asc" },
    take: limit,
    select: {
      id: true,
      title: true,
      startDate: true,
      venue: true,
      category: true,
      price: true,
    },
  });

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it";
  const isDark = theme === "dark";
  const bg = isDark ? "#18181b" : "#ffffff";
  const text = isDark ? "#fafafa" : "#09090b";
  const muted = isDark ? "#a1a1aa" : "#71717a";
  const border = isDark ? "#27272a" : "#e4e4e7";

  const eventRows = events.map((e) => {
    const date = new Date(e.startDate);
    const day = date.getDate();
    const month = date.toLocaleDateString("it-IT", { month: "short" }).toUpperCase();
    const time = date.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
    const price = e.price ? `€${e.price}` : "Gratis";

    return `
      <a href="${baseUrl}/events/${e.id}" target="_blank" rel="noopener"
         style="display:flex;gap:12px;padding:12px;border-bottom:1px solid ${border};text-decoration:none;color:inherit;transition:background 0.15s"
         onmouseover="this.style.background='${isDark ? "#27272a" : "#f4f4f5"}'"
         onmouseout="this.style.background='transparent'">
        <div style="min-width:44px;text-align:center">
          <div style="font-size:18px;font-weight:700;line-height:1;color:${text}">${day}</div>
          <div style="font-size:10px;font-weight:600;color:${muted}">${month}</div>
        </div>
        <div style="flex:1;min-width:0">
          <div style="font-size:13px;font-weight:600;color:${text};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e.title}</div>
          <div style="font-size:11px;color:${muted};margin-top:2px">${e.venue} · ${time} · ${price}</div>
        </div>
      </a>
    `;
  }).join("");

  const emptyState = events.length === 0 ? `
    <div style="padding:24px;text-align:center;color:${muted};font-size:13px">
      Nessun evento in programma
    </div>
  ` : "";

  const html = `<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: ${bg}; color: ${text}; }
  </style>
</head>
<body>
  <div style="border:1px solid ${border};border-radius:12px;overflow:hidden">
    <div style="padding:12px 16px;border-bottom:1px solid ${border};display:flex;align-items:center;justify-content:space-between">
      <div style="display:flex;align-items:center;gap:8px">
        <span style="display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:6px;background:${text};color:${bg};font-size:10px;font-weight:700">PV</span>
        <span style="font-size:13px;font-weight:600;color:${text}">Eventi a ${city}</span>
      </div>
      <a href="${baseUrl}/events?city=${encodeURIComponent(city)}" target="_blank" rel="noopener"
         style="font-size:11px;color:${muted};text-decoration:none">
        Vedi tutti →
      </a>
    </div>
    ${emptyState || eventRows}
    <div style="padding:8px 16px;text-align:center;border-top:1px solid ${border}">
      <a href="${baseUrl}" target="_blank" rel="noopener" style="font-size:10px;color:${muted};text-decoration:none">
        Powered by PiazzaViva
      </a>
    </div>
  </div>
</body>
</html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300", // Cache for 5 minutes
    },
  });
}
