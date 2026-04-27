// AI-powered content intelligence using OpenAI API
// Provides event classification, description enhancement, NLU search, and translation
// Gracefully falls back to existing logic when API is unavailable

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
