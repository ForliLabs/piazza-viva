import { prisma } from "@/lib/db";
import type { EventCategory } from "@/lib/data";

export type ScrapedEvent = {
  title: string;
  description: string;
  startDate: string;
  endDate?: string;
  venue: string;
  address: string;
  city?: string;
  category: EventCategory;
  organizer: string;
  organizerInfo?: string;
  price?: number | null;
  image?: string;
  sourceUrl?: string;
  sourceName: string;
};

export interface SourceAdapter {
  name: string;
  type: "rss" | "web" | "api";
  scrape(): Promise<ScrapedEvent[]>;
}

// Category classifier using keyword matching
const categoryKeywords: Record<EventCategory, string[]> = {
  cultura: ["mostra", "museo", "arte", "esposizione", "galleria", "cultura", "patrimonio", "visita guidata"],
  musica: ["concerto", "musica", "festival", "live", "jazz", "rock", "dj", "orchestra"],
  cibo: ["cibo", "vino", "degustazione", "mercato", "food", "gastronomia", "cucina", "birra"],
  sport: ["sport", "corsa", "torneo", "partita", "calcio", "basket", "padel", "fitness"],
  universita: ["università", "campus", "studenti", "laurea", "orientamento", "hackathon", "career"],
  famiglia: ["bambini", "famiglia", "laboratorio", "cinema", "ragazzi", "giochi", "parco"],
  tradizione: ["tradizione", "festa", "sagra", "rievocazione", "popolare", "folklore"],
  social: ["aperitivo", "socialità", "incontro", "networking", "community", "serata"],
};

export function classifyCategory(text: string): EventCategory {
  const lower = text.toLowerCase();
  let bestCategory: EventCategory = "social";
  let bestScore = 0;

  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    const score = keywords.reduce((acc, kw) => acc + (lower.includes(kw) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category as EventCategory;
    }
  }

  return bestCategory;
}

// Deduplication: check if a similar event already exists
export async function isDuplicate(event: ScrapedEvent): Promise<boolean> {
  const startDate = new Date(event.startDate);
  const dayStart = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  const dayEnd = new Date(dayStart.getTime() + 86400000);

  const existing = await prisma.event.findFirst({
    where: {
      title: { contains: event.title.substring(0, 20) },
      startDate: { gte: dayStart, lt: dayEnd },
    },
  });

  return !!existing;
}

// Ingest scraped events into the database as draft
export async function ingestScrapedEvents(events: ScrapedEvent[]) {
  const results = { ingested: 0, duplicates: 0, errors: 0 };

  for (const event of events) {
    try {
      if (await isDuplicate(event)) {
        results.duplicates++;
        continue;
      }

      const id = `scraped-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

      await prisma.event.create({
        data: {
          id,
          title: event.title,
          description: event.description,
          startDate: new Date(event.startDate),
          endDate: event.endDate ? new Date(event.endDate) : null,
          venue: event.venue,
          address: event.address,
          city: event.city || "Forlì",
          category: event.category,
          organizer: event.organizer,
          organizerInfo: event.organizerInfo || `Evento importato da ${event.sourceName}`,
          price: event.price ?? null,
          image: event.image || `${event.title} — ${event.venue}`,
          status: "draft", // Scraped events start as drafts for review
          source: "scraped",
          latitude: 44.222,
          longitude: 12.041,
        },
      });

      results.ingested++;
    } catch {
      results.errors++;
    }
  }

  return results;
}

// RSS Feed adapter
export class RSSAdapter implements SourceAdapter {
  name: string;
  type: "rss" = "rss";
  private url: string;

  constructor(name: string, url: string) {
    this.name = name;
    this.url = url;
  }

  async scrape(): Promise<ScrapedEvent[]> {
    try {
      const response = await fetch(this.url, { signal: AbortSignal.timeout(10000) });
      if (!response.ok) return [];

      const text = await response.text();
      return this.parseRSS(text);
    } catch {
      return [];
    }
  }

  private parseRSS(xml: string): ScrapedEvent[] {
    const events: ScrapedEvent[] = [];
    // Simple XML parsing for RSS items
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match;

    while ((match = itemRegex.exec(xml)) !== null) {
      const item = match[1];
      const title = this.extractTag(item, "title");
      const description = this.extractTag(item, "description");
      const pubDate = this.extractTag(item, "pubDate");

      if (title && description) {
        const category = classifyCategory(`${title} ${description}`);
        events.push({
          title,
          description: description.replace(/<[^>]*>/g, "").slice(0, 500),
          startDate: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
          venue: "Da confermare",
          address: "Forlì",
          category,
          organizer: this.name,
          sourceName: this.name,
        });
      }
    }

    return events;
  }

  private extractTag(text: string, tag: string): string {
    const regex = new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, "i");
    const match = regex.exec(text);
    return match ? match[1].trim() : "";
  }
}

// Get all configured scraping sources
export async function getScrapingSources() {
  return prisma.scrapedSource.findMany({
    where: { enabled: true },
    orderBy: { name: "asc" },
  });
}

// Run all scrapers
export async function runAllScrapers() {
  const sources = await getScrapingSources();
  const allResults = { totalIngested: 0, totalDuplicates: 0, totalErrors: 0, sources: 0 };

  for (const source of sources) {
    try {
      let adapter: SourceAdapter;

      if (source.type === "rss") {
        adapter = new RSSAdapter(source.name, source.url);
      } else {
        continue; // Other types can be added later
      }

      const events = await adapter.scrape();
      const results = await ingestScrapedEvents(events);

      allResults.totalIngested += results.ingested;
      allResults.totalDuplicates += results.duplicates;
      allResults.totalErrors += results.errors;
      allResults.sources++;

      // Update last scraped timestamp
      await prisma.scrapedSource.update({
        where: { id: source.id },
        data: { lastScraped: new Date() },
      });
    } catch {
      allResults.totalErrors++;
    }
  }

  return allResults;
}
