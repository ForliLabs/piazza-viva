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
    } catch (error) {
      results.errors++;
      console.error(
        `[Scraper] Failed to ingest "${event.title}" from ${event.sourceName}: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }

  return results;
}

// RSS Feed adapter
export class RSSAdapter implements SourceAdapter {
  name: string;
  type = "rss" as const;
  private url: string;

  constructor(name: string, url: string) {
    this.name = name;
    this.url = url;
  }

  async scrape(): Promise<ScrapedEvent[]> {
    try {
      const response = await fetch(this.url, { signal: AbortSignal.timeout(10000) });
      if (!response.ok) {
        console.warn(`[Scraper] RSS source ${this.name} responded with ${response.status}`);
        return [];
      }

      const text = await response.text();
      return this.parseRSS(text);
    } catch (error) {
      console.error(
        `[Scraper] RSS source ${this.name} failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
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

// Levenshtein distance for fuzzy deduplication
function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      const cost = b.charAt(i - 1) === a.charAt(j - 1) ? 0 : 1;
      matrix[i][j] = Math.min(matrix[i - 1][j] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j - 1] + cost);
    }
  }
  return matrix[b.length][a.length];
}

export function isFuzzyDuplicate(a: string, b: string, threshold = 0.3): boolean {
  const normalA = a.toLowerCase().trim();
  const normalB = b.toLowerCase().trim();
  if (normalA === normalB) return true;
  const maxLen = Math.max(normalA.length, normalB.length);
  if (maxLen === 0) return true;
  const distance = levenshteinDistance(normalA, normalB);
  return distance / maxLen <= threshold;
}

// Create adapter from source config
async function createAdapter(
  source: { name: string; type: string; url: string },
): Promise<SourceAdapter | null> {
  if (source.type === "rss") {
    // Use ForlìToday adapter for forlitoday URLs, generic RSS otherwise
    if (source.url.includes("forlitoday")) {
      const { ForliTodayAdapter } = await import("./forlitoday");
      return new ForliTodayAdapter(source.url);
    }
    return new RSSAdapter(source.name, source.url);
  }

  if (source.type === "web") {
    if (source.url.includes("unibo")) {
      const { UniversityAdapter } = await import("./university");
      return new UniversityAdapter(source.url);
    }
    if (source.url.includes("comune.forli")) {
      const { MunicipalAdapter } = await import("./municipal");
      return new MunicipalAdapter(source.url);
    }
  }

  return null;
}

// Run all scrapers with orchestration and health reporting
export async function runAllScrapers() {
  const sources = await getScrapingSources();
  const allResults = {
    totalIngested: 0,
    totalDuplicates: 0,
    totalErrors: 0,
    sources: 0,
    sourceResults: [] as Array<{ name: string; ingested: number; duplicates: number; errors: number }>,
  };

  for (const source of sources) {
    try {
      const adapter = await createAdapter(source);
      if (!adapter) continue;

      const events = await adapter.scrape();
      const results = await ingestScrapedEvents(events);

      allResults.totalIngested += results.ingested;
      allResults.totalDuplicates += results.duplicates;
      allResults.totalErrors += results.errors;
      allResults.sources++;
      allResults.sourceResults.push({
        name: source.name,
        ingested: results.ingested,
        duplicates: results.duplicates,
        errors: results.errors,
      });

      // Update last scraped timestamp
      await prisma.scrapedSource.update({
        where: { id: source.id },
        data: { lastScraped: new Date() },
      });
    } catch (error) {
      allResults.totalErrors++;
      allResults.sourceResults.push({
        name: source.name,
        ingested: 0,
        duplicates: 0,
        errors: 1,
      });
      console.error(
        `[Scraper] Source ${source.name} failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }

  return allResults;
}

// Get scraper pipeline health
export async function getScraperHealth() {
  const sources = await prisma.scrapedSource.findMany({
    orderBy: { name: "asc" },
  });

  const recentEvents = await prisma.event.count({
    where: {
      source: "scraped",
      createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    },
  });

  const totalScraped = await prisma.event.count({ where: { source: "scraped" } });
  const draftScraped = await prisma.event.count({ where: { source: "scraped", status: "draft" } });

  return {
    sources: sources.map((s) => ({
      ...s,
      lastScraped: s.lastScraped?.toISOString() || null,
      stale: s.lastScraped ? Date.now() - s.lastScraped.getTime() > 24 * 60 * 60 * 1000 : true,
    })),
    stats: {
      totalScraped,
      draftScraped,
      recentEvents,
    },
  };
}
