import { getEnabledCities, getCityEventStats } from "@/lib/cities";

export const dynamic = "force-dynamic";

export async function GET() {
  const [cities, stats] = await Promise.all([
    getEnabledCities(),
    getCityEventStats(),
  ]);

  return Response.json({ cities, stats });
}
