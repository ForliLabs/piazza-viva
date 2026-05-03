// AI-powered content intelligence using OpenAI API
// Provides event classification, description enhancement, NLU search, and translation
// Gracefully falls back to existing logic when API is unavailable

import { prisma } from "@/lib/db";
import type { EventCategory } from "@/lib/types";

type OpenAIResponse = {
  choices: Array<{
    message: { content: string };
  }>;
  usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
};

let totalTokensUsed = 0;
let totalRequests = 0;

async function callOpenAI(
  systemPrompt: string,
  userPrompt: string,
  maxTokens = 500,
): Promise<{ content: string; tokens: number } | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: maxTokens,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      console.error("[AI] API error:", response.status, await response.text());
      return null;
    }

    const data = (await response.json()) as OpenAIResponse;
    const content = data.choices?.[0]?.message?.content || "";
    const tokens = data.usage?.total_tokens || 0;

    totalTokensUsed += tokens;
    totalRequests++;

    return { content, tokens };
  } catch (error) {
    console.error("[AI] Request failed:", error);
    return null;
  }
}

// ── Event Classification ────────────────────────────────────────────────

const CATEGORIES: EventCategory[] = [
  "cultura", "musica", "cibo", "sport", "universita", "famiglia", "tradizione", "social",
];

const CATEGORY_DESCRIPTIONS: Record<EventCategory, string> = {
  cultura: "Art exhibitions, museums, guided tours, cultural heritage, theater, cinema",
  musica: "Concerts, festivals, DJ sets, live music, opera",
  cibo: "Food markets, wine tastings, cooking classes, gastronomic festivals",
  sport: "Races, tournaments, outdoor activities, yoga, cycling, hiking",
  universita: "University events, orientations, academic lectures, student activities",
  famiglia: "Family workshops, children's activities, puppet shows, kid-friendly events",
  tradizione: "Folk festivals, historical reenactments, local traditions, patron saint celebrations",
  social: "Meetups, networking, aperitivo, community gatherings, volunteering",
};

export async function classifyEvent(
  title: string,
  description: string,
): Promise<{ category: EventCategory; confidence: number }> {
  const categoryList = CATEGORIES.map(
    (cat) => `- ${cat}: ${CATEGORY_DESCRIPTIONS[cat]}`,
  ).join("\n");

  const result = await callOpenAI(
    `You are an Italian event classifier. Classify events into exactly one of these categories:\n${categoryList}\n\nRespond with JSON: {"category": "...", "confidence": 0.0-1.0}`,
    `Title: ${title}\nDescription: ${description}`,
    100,
  );

  if (!result) {
    return keywordClassify(title, description);
  }

  try {
    const parsed = JSON.parse(result.content) as { category: string; confidence: number };
    if (CATEGORIES.includes(parsed.category as EventCategory)) {
      return { category: parsed.category as EventCategory, confidence: parsed.confidence };
    }
  } catch {
    // Fall through to keyword classifier
  }

  return keywordClassify(title, description);
}

function keywordClassify(title: string, description: string): { category: EventCategory; confidence: number } {
  const text = `${title} ${description}`.toLowerCase();
  const keywords: Record<EventCategory, string[]> = {
    musica: ["concerto", "musica", "live", "dj", "festival", "band", "cantante", "opera"],
    cibo: ["cibo", "vino", "degustazione", "mercato", "gastronomia", "cucina", "food", "wine"],
    sport: ["sport", "corsa", "torneo", "calcio", "yoga", "escursione", "ciclismo"],
    universita: ["università", "studenti", "campus", "lezione", "orientamento"],
    famiglia: ["bambini", "famiglia", "laboratorio", "ragazzi", "scuola"],
    tradizione: ["tradizione", "festa patronale", "rievocazione", "storico", "sagra"],
    social: ["aperitivo", "meetup", "incontro", "networking", "volontariato"],
    cultura: ["mostra", "museo", "arte", "teatro", "cinema", "cultura", "libro"],
  };

  for (const [cat, words] of Object.entries(keywords)) {
    if (words.some((w) => text.includes(w))) {
      return { category: cat as EventCategory, confidence: 0.6 };
    }
  }

  return { category: "cultura", confidence: 0.3 };
}

// ── Description Enhancement ─────────────────────────────────────────────

export async function enhanceDescription(
  title: string,
  description: string,
  venue: string,
  city: string,
): Promise<string> {
  if (description.length >= 100) return description;

  const result = await callOpenAI(
    `Sei un copywriter italiano specializzato in eventi locali. Espandi la descrizione di un evento mantenendo l'accuratezza fattuale. Scrivi in italiano naturale e coinvolgente, 2-3 frasi. Non inventare dettagli non presenti nel titolo.`,
    `Titolo: ${title}\nDescrizione attuale: ${description}\nLuogo: ${venue}, ${city}`,
    200,
  );

  return result?.content || description;
}

// ── Semantic Duplicate Detection ────────────────────────────────────────

export async function checkDuplicate(
  title: string,
  date: string,
  venue: string,
  existingEvents: Array<{ title: string; startDate: string; venue: string }>,
): Promise<{ isDuplicate: boolean; matchedIndex: number; similarity: number }> {
  // Quick pre-filter: only compare events on same date
  const targetDate = new Date(date).toDateString();
  const candidates = existingEvents.filter(
    (e) => new Date(e.startDate).toDateString() === targetDate,
  );

  if (candidates.length === 0) {
    return { isDuplicate: false, matchedIndex: -1, similarity: 0 };
  }

  // Simple title similarity (Jaccard on words)
  const titleWords = new Set(title.toLowerCase().split(/\s+/));

  for (let i = 0; i < candidates.length; i++) {
    const candidateWords = new Set(candidates[i].title.toLowerCase().split(/\s+/));
    const intersection = [...titleWords].filter((w) => candidateWords.has(w)).length;
    const union = new Set([...titleWords, ...candidateWords]).size;
    const similarity = union > 0 ? intersection / union : 0;

    if (similarity > 0.7) {
      return { isDuplicate: true, matchedIndex: i, similarity };
    }
  }

  // If no quick match, try LLM for semantic comparison
  if (candidates.length > 0) {
    const candidateList = candidates.slice(0, 5).map((c) => `"${c.title}" at ${c.venue}`).join("; ");
    const result = await callOpenAI(
      `Compare event titles to detect duplicates. Respond with JSON: {"isDuplicate": boolean, "matchedIndex": number, "similarity": 0.0-1.0}. matchedIndex is 0-based index in the list, or -1 if no duplicate.`,
      `New event: "${title}" at ${venue}\nExisting events: ${candidateList}`,
      100,
    );

    if (result) {
      try {
        return JSON.parse(result.content);
      } catch {
        // Fall through
      }
    }
  }

  return { isDuplicate: false, matchedIndex: -1, similarity: 0 };
}

// ── Natural Language Search ─────────────────────────────────────────────

export type NLUSearchResult = {
  category?: EventCategory;
  timeFilter?: "oggi" | "stasera" | "weekend" | "settimana";
  priceFilter?: "gratis" | "a_pagamento";
  query?: string;
  understood: boolean;
};

export async function parseNaturalLanguageQuery(query: string): Promise<NLUSearchResult> {
  // Quick keyword detection before calling LLM
  const lower = query.toLowerCase();

  // If it's a simple keyword search, skip LLM
  if (lower.split(/\s+/).length <= 2 && !lower.includes("?")) {
    return { query, understood: false };
  }

  const result = await callOpenAI(
    `Sei un parser di query di ricerca per eventi italiani. Analizza la query e rispondi con JSON:
{
  "category": "cultura|musica|cibo|sport|universita|famiglia|tradizione|social" (opzionale),
  "timeFilter": "oggi|stasera|weekend|settimana" (opzionale),
  "priceFilter": "gratis|a_pagamento" (opzionale),
  "query": "termini di ricerca estratti" (opzionale),
  "understood": true/false
}`,
    query,
    150,
  );

  if (!result) return { query, understood: false };

  try {
    return JSON.parse(result.content) as NLUSearchResult;
  } catch {
    return { query, understood: false };
  }
}

// ── Auto-Translation ────────────────────────────────────────────────────

const translationCache = new Map<string, string>();

export async function translateToEnglish(text: string): Promise<string> {
  const cacheKey = text.slice(0, 100);
  const cached = translationCache.get(cacheKey);
  if (cached) return cached;

  const result = await callOpenAI(
    `Translate the following Italian text to English. Maintain the tone and style. Return only the translation.`,
    text,
    300,
  );

  const translation = result?.content || text;
  translationCache.set(cacheKey, translation);
  return translation;
}

export async function translateToItalian(text: string): Promise<string> {
  const result = await callOpenAI(
    `Translate the following English text to Italian. Maintain the tone and style. Return only the translation.`,
    text,
    300,
  );

  return result?.content || text;
}

// ── Moonshot Helpers ────────────────────────────────────────────────────

export type SignalExtraction = {
  title: string;
  description: string;
  startDate: string;
  venue: string;
  address: string;
  city: string;
  category: EventCategory;
  organizer: string;
  organizerInfo: string;
  price: number | null;
  confidence: number;
};

function parseDateFromSignal(text: string) {
  const dateMatch = text.match(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);
  if (dateMatch) {
    const day = Number(dateMatch[1]);
    const month = Number(dateMatch[2]) - 1;
    const year = Number(dateMatch[3].length === 2 ? `20${dateMatch[3]}` : dateMatch[3]);
    return new Date(year, month, day, 20, 30).toISOString();
  }

  const lower = text.toLowerCase();
  if (lower.includes("stasera")) {
    const today = new Date();
    today.setHours(20, 30, 0, 0);
    return today.toISOString();
  }

  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  nextWeek.setHours(20, 30, 0, 0);
  return nextWeek.toISOString();
}

function extractVenueFromSignalText(text: string) {
  const match = text.match(/(?:presso|da|a|@|luogo|location)\s+([^\n,.;]{3,80})/i);
  return match?.[1]?.trim() || "Luogo da confermare";
}

function extractPriceFromSignalText(text: string) {
  const match = text.match(/(?:€|euro)\s?(\d+(?:[\.,]\d{1,2})?)/i);
  if (!match) return null;
  return Number(match[1].replace(",", "."));
}

export async function extractEventFromSignal(params: {
  text: string;
  platform: string;
  channelName?: string;
  sourceUrl?: string;
  city?: string;
}): Promise<SignalExtraction> {
  const fallbackCategory = await classifyEvent(params.channelName || params.platform, params.text);
  const firstLine = params.text.split(/\n+/).map((line) => line.trim()).find(Boolean) || `${params.platform} signal`;
  const heuristic: SignalExtraction = {
    title: firstLine.slice(0, 90),
    description: params.text.slice(0, 400),
    startDate: parseDateFromSignal(params.text),
    venue: extractVenueFromSignalText(params.text),
    address: extractVenueFromSignalText(params.text),
    city: params.city || "Forlì",
    category: fallbackCategory.category,
    organizer: params.channelName || `${params.platform} community`,
    organizerInfo: `Segnale social raccolto da ${params.platform}${params.sourceUrl ? ` · ${params.sourceUrl}` : ""}`,
    price: extractPriceFromSignalText(params.text),
    confidence: fallbackCategory.confidence,
  };

  const result = await callOpenAI(
    "You extract structured event data from noisy Italian social posts. Return strict JSON with keys title, description, startDate, venue, address, city, category, organizer, organizerInfo, price, confidence. Use one category from cultura|musica|cibo|sport|universita|famiglia|tradizione|social.",
    `Platform: ${params.platform}\nChannel: ${params.channelName || "unknown"}\nPost:\n${params.text}`,
    250,
  );

  if (!result) return heuristic;

  try {
    const parsed = JSON.parse(result.content) as Partial<SignalExtraction>;
    return {
      ...heuristic,
      ...parsed,
      category: CATEGORIES.includes(parsed.category as EventCategory)
        ? (parsed.category as EventCategory)
        : heuristic.category,
      confidence: typeof parsed.confidence === "number" ? parsed.confidence : heuristic.confidence,
      price: typeof parsed.price === "number" ? parsed.price : heuristic.price,
      startDate: parsed.startDate || heuristic.startDate,
    };
  } catch {
    return heuristic;
  }
}

export async function forecastAttendance(params: {
  eventId?: string;
  category: EventCategory;
  city?: string;
  price?: number | null;
}) {
  const history = await prisma.event.findMany({
    where: {
      category: params.category,
      city: params.city || "Forlì",
      startDate: { lt: new Date() },
      status: "published",
    },
    include: {
      attendances: { where: { type: "going" } },
      tickets: { where: { status: { in: ["active", "used"] } } },
    },
    orderBy: { startDate: "desc" },
    take: 12,
  });

  const sample = history.map((event) => {
    const attendance = event.attendances.reduce((total, item) => total + Math.max(1, item.groupSize), 0);
    const tickets = event.tickets.length;
    return Math.max(attendance, tickets, 12);
  });

  const average = sample.length > 0
    ? Math.round(sample.reduce((total, value) => total + value, 0) / sample.length)
    : 45;

  const benchmark = await prisma.event.aggregate({
    where: {
      category: params.category,
      city: params.city || "Forlì",
      price: { not: null },
    },
    _avg: { price: true },
  });

  let expectedAttendance = average;
  if (params.price && benchmark._avg.price && params.price > benchmark._avg.price * 1.25) {
    expectedAttendance = Math.max(12, Math.round(expectedAttendance * 0.88));
  }

  return {
    expectedAttendance,
    expectedRange: [Math.max(8, Math.round(expectedAttendance * 0.75)), Math.round(expectedAttendance * 1.2)] as [number, number],
    confidence: sample.length >= 8 ? "alta" : sample.length >= 4 ? "media" : "iniziale",
    reasoning: sample.length > 0
      ? `Basato su ${sample.length} eventi storici nella categoria ${params.category} a ${params.city || "Forlì"}.`
      : `Non ci sono abbastanza comparabili: previsione bootstrap dai segnali di piattaforma.`,
  };
}

export async function suggestTicketPrice(params: {
  category: EventCategory;
  city?: string;
  currentPrice?: number | null;
}) {
  const benchmark = await prisma.event.aggregate({
    where: {
      category: params.category,
      city: params.city || "Forlì",
      price: { not: null },
    },
    _avg: { price: true },
  });

  const suggestedPrice = benchmark._avg.price ? Math.round(benchmark._avg.price * 100) / 100 : params.currentPrice ?? null;

  return {
    suggestedPrice,
    benchmark: benchmark._avg.price ? Math.round(benchmark._avg.price * 100) / 100 : null,
    reasoning: suggestedPrice === null
      ? "Gli eventi simili tendono a essere gratuiti o a donazione libera."
      : `Benchmark storico costruito sulle uscite a pagamento della stessa categoria in città.`,
  };
}

export async function detectScheduleConflicts(params: {
  eventId?: string;
  startDate: string;
  city?: string;
  category?: string;
}) {
  const start = new Date(params.startDate);
  const dayStart = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

  const conflicts = await prisma.event.findMany({
    where: {
      id: params.eventId ? { not: params.eventId } : undefined,
      city: params.city || "Forlì",
      status: "published",
      startDate: { gte: dayStart, lt: dayEnd },
    },
    select: { id: true, title: true, venue: true, category: true },
    orderBy: { startDate: "asc" },
    take: 6,
  });

  return conflicts.map((conflict) => ({
    ...conflict,
    risk: conflict.category === params.category ? "alto" : conflicts.length >= 4 ? "medio" : "basso",
  }));
}

export async function recommendScheduleOptions(params: {
  category: EventCategory;
  city?: string;
  baseDate?: string;
}) {
  const anchor = params.baseDate ? new Date(params.baseDate) : new Date();
  const options = Array.from({ length: 5 }, (_, index) => {
    const date = new Date(anchor.getTime() + (index + 1) * 24 * 60 * 60 * 1000);
    date.setHours(20, 30, 0, 0);
    return date;
  });

  const counts = await Promise.all(options.map(async (date) => {
    const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
    const sameDay = await prisma.event.count({
      where: {
        city: params.city || "Forlì",
        startDate: { gte: dayStart, lt: dayEnd },
        status: "published",
      },
    });

    return {
      date: date.toISOString(),
      score: Math.max(35, 100 - sameDay * 12 - (date.getDay() === 1 ? 10 : 0)),
      note: sameDay === 0 ? "Slot libero con concorrenza quasi nulla." : `${sameDay} eventi già programmati in città.`,
    };
  }));

  return counts.sort((a, b) => b.score - a.score).slice(0, 3);
}

export async function generateMarketingCopy(params: {
  title: string;
  description: string;
  venue: string;
  city: string;
  startDate: string;
  price: number | null;
}) {
  const fallback = {
    whatsapp: `${params.title} · ${new Date(params.startDate).toLocaleDateString("it-IT", { day: "numeric", month: "long" })} da ${params.venue}. ${params.price ? `Ingresso €${params.price}.` : "Ingresso libero."} ${params.description.slice(0, 120)}...`,
    instagram: `${params.title} arriva a ${params.city}. ${params.description.slice(0, 140)} #Forli #PiazzaViva #eventi`,
    email: `Nuovo appuntamento da non perdere: ${params.title} a ${params.venue}. ${params.description.slice(0, 160)}`,
  };

  const result = await callOpenAI(
    "Write three concise promotional copies in Italian. Return strict JSON with keys whatsapp, instagram, email.",
    `Titolo: ${params.title}\nDescrizione: ${params.description}\nVenue: ${params.venue}\nCittà: ${params.city}\nData: ${params.startDate}\nPrezzo: ${params.price ?? "gratis"}`,
    220,
  );

  if (!result) return fallback;

  try {
    return { ...fallback, ...(JSON.parse(result.content) as Partial<typeof fallback>) };
  } catch {
    return fallback;
  }
}

export async function buildOrganizerCopilot(eventId: string) {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) throw new Error("Evento non trovato.");

  const [forecast, pricing, conflicts, schedule, copy] = await Promise.all([
    forecastAttendance({
      eventId,
      category: event.category as EventCategory,
      city: event.city,
      price: event.price,
    }),
    suggestTicketPrice({
      category: event.category as EventCategory,
      city: event.city,
      currentPrice: event.price,
    }),
    detectScheduleConflicts({
      eventId,
      startDate: event.startDate.toISOString(),
      city: event.city,
      category: event.category,
    }),
    recommendScheduleOptions({
      category: event.category as EventCategory,
      city: event.city,
      baseDate: event.startDate.toISOString(),
    }),
    generateMarketingCopy({
      title: event.title,
      description: event.description,
      venue: event.venue,
      city: event.city,
      startDate: event.startDate.toISOString(),
      price: event.price,
    }),
  ]);

  return { forecast, pricing, conflicts, schedule, copy };
}

// ── Usage Stats ─────────────────────────────────────────────────────────

export function getAIUsageStats() {
  const costPer1MTokens = 0.15; // GPT-4o-mini input
  const estimatedCost = (totalTokensUsed / 1_000_000) * costPer1MTokens;

  return {
    totalRequests,
    totalTokensUsed,
    estimatedCost: Math.round(estimatedCost * 1000) / 1000,
    configured: !!process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
  };
}

export function isAIConfigured(): boolean {
  return !!process.env.OPENAI_API_KEY;
}
