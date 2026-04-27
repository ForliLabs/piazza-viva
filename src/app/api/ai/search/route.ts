import { parseNaturalLanguageQuery } from "@/lib/ai";
import { searchEvents, filterEvents, getAllEvents, normalizeCategory, normalizeDateFilter } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";

  if (!query.trim()) {
    return Response.json({ events: [], nlu: null });
  }

  try {
    // Try NLU parsing for natural language queries
    const nlu = await parseNaturalLanguageQuery(query);

    if (nlu.understood) {
      // Use structured filters from NLU
      let events = await getAllEvents();

      if (nlu.category) {
        const category = normalizeCategory(nlu.category);
        events = filterEvents(events, category, "tutti");
      }

      if (nlu.timeFilter) {
        const dateFilter = normalizeDateFilter(nlu.timeFilter === "stasera" ? "oggi" : nlu.timeFilter);
        events = filterEvents(events, undefined, dateFilter);
      }

      if (nlu.priceFilter === "gratis") {
        events = events.filter((e) => !e.price || e.price === 0);
      } else if (nlu.priceFilter === "a_pagamento") {
        events = events.filter((e) => e.price && e.price > 0);
      }

      // Additional keyword filter if NLU extracted a query
      if (nlu.query) {
        const q = nlu.query.toLowerCase();
        events = events.filter(
          (e) =>
            e.title.toLowerCase().includes(q) ||
            e.description.toLowerCase().includes(q) ||
            e.venue.toLowerCase().includes(q),
        );
      }

      return Response.json({ events: events.slice(0, 20), nlu });
    }

    // Fall back to standard search
    const events = await searchEvents(query, 20);
    return Response.json({ events, nlu: null });
  } catch (error) {
    // Fall back to standard search on error
    const events = await searchEvents(query, 20);
    return Response.json({ events, nlu: null, error: error instanceof Error ? error.message : "NLU fallback" });
  }
}
