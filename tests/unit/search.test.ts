import { describe, it, expect } from "vitest";
import { tokenizeQuery, scoreEvent, highlightMatches } from "@/lib/search";
import type { EventRecord } from "@/lib/types";

function makeEvent(overrides: Partial<EventRecord> = {}): EventRecord {
  return {
    id: "test-1",
    title: "Concerto in Piazza",
    description: "Un bellissimo concerto dal vivo",
    startDate: "2026-05-20T21:00:00+02:00",
    venue: "Piazza Saffi",
    address: "Piazza Aurelio Saffi",
    city: "Forlì",
    category: "musica",
    organizer: "Comune di Forlì",
    organizerInfo: "Ingresso libero",
    price: null,
    image: "Palco e luci",
    latitude: 44.2226,
    longitude: 12.0409,
    ...overrides,
  };
}

describe("tokenizeQuery", () => {
  it("splits on whitespace and lowercases", () => {
    expect(tokenizeQuery("Concerto Piazza")).toEqual(["concerto", "piazza"]);
  });

  it("strips accents", () => {
    expect(tokenizeQuery("Forlì città")).toEqual(["forli", "citta"]);
  });

  it("removes short tokens (< 2 chars)", () => {
    expect(tokenizeQuery("a il concerto")).toEqual(["il", "concerto"]);
  });

  it("returns empty array for empty input", () => {
    expect(tokenizeQuery("")).toEqual([]);
    expect(tokenizeQuery("   ")).toEqual([]);
  });

  it("handles special characters", () => {
    expect(tokenizeQuery("cibo & vino")).toEqual(["cibo", "vino"]);
  });
});

describe("scoreEvent", () => {
  const event = makeEvent();

  it("returns 0 for no tokens", () => {
    expect(scoreEvent(event, [])).toBe(0);
  });

  it("scores higher for title matches", () => {
    const titleScore = scoreEvent(event, ["concerto"]);
    const descScore = scoreEvent(makeEvent({ title: "Test", description: "Un concerto" }), ["concerto"]);
    expect(titleScore).toBeGreaterThan(descScore);
  });

  it("returns 0 when no tokens match", () => {
    expect(scoreEvent(event, ["xyz123"])).toBe(0);
  });

  it("gives bonus when all tokens match", () => {
    const singleScore = scoreEvent(event, ["concerto"]);
    const multiScore = scoreEvent(event, ["concerto", "piazza"]);
    expect(multiScore).toBeGreaterThan(singleScore);
  });

  it("scores venue matches", () => {
    const score = scoreEvent(event, ["saffi"]);
    expect(score).toBeGreaterThan(0);
  });

  it("scores city matches", () => {
    const score = scoreEvent(event, ["forli"]);
    expect(score).toBeGreaterThan(0);
  });
});

describe("highlightMatches", () => {
  it("wraps matched text in <mark> tags", () => {
    const result = highlightMatches("Concerto in Piazza", ["concerto"]);
    expect(result).toContain("<mark>Concerto</mark>");
  });

  it("is case-insensitive", () => {
    const result = highlightMatches("PIAZZA Saffi", ["piazza"]);
    expect(result).toContain("<mark>PIAZZA</mark>");
  });

  it("handles multiple tokens", () => {
    const result = highlightMatches("Concerto in Piazza Saffi", ["concerto", "saffi"]);
    expect(result).toContain("<mark>Concerto</mark>");
    expect(result).toContain("<mark>Saffi</mark>");
  });

  it("returns original text when no tokens", () => {
    expect(highlightMatches("Hello", [])).toBe("Hello");
  });

  it("escapes HTML in input text", () => {
    const result = highlightMatches("<script>alert('xss')</script>", ["script"]);
    expect(result).not.toContain("<script>");
    expect(result).toContain("&lt;");
  });

  it("handles special regex characters in tokens", () => {
    const result = highlightMatches("Test (parens)", ["(parens)"]);
    expect(result).toContain("<mark>(parens)</mark>");
  });
});
