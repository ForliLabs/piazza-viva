import { describe, it, expect } from "vitest";
import { normalizeSortOption, sortEvents } from "@/lib/sort";
import type { EventRecord } from "@/lib/types";

/** Minimal EventRecord factory for sort tests */
function makeEvent(overrides: Partial<EventRecord> & { id: string }): EventRecord {
  return {
    title: "Test Event",
    description: "Description",
    startDate: "2025-07-15T18:00:00Z",
    venue: "Test Venue",
    address: "Via Test 1",
    city: "Forlì",
    category: "cultura",
    organizer: "Organizer",
    organizerInfo: "Info",
    price: null,
    image: "img",
    latitude: 44.222,
    longitude: 12.041,
    featured: false,
    ...overrides,
  };
}

describe("normalizeSortOption", () => {
  it("defaults to 'date' for undefined", () => {
    expect(normalizeSortOption(undefined)).toBe("date");
  });

  it("defaults to 'date' for unknown value", () => {
    expect(normalizeSortOption("unknown")).toBe("date");
  });

  it("passes through 'price'", () => {
    expect(normalizeSortOption("price")).toBe("price");
  });

  it("passes through 'popularity'", () => {
    expect(normalizeSortOption("popularity")).toBe("popularity");
  });

  it("passes through 'recent'", () => {
    expect(normalizeSortOption("recent")).toBe("recent");
  });

  it("passes through 'date'", () => {
    expect(normalizeSortOption("date")).toBe("date");
  });
});

describe("sortEvents", () => {
  const a = makeEvent({ id: "a", startDate: "2025-07-10T10:00:00Z", price: 15, title: "Zara" });
  const b = makeEvent({ id: "b", startDate: "2025-07-08T10:00:00Z", price: null, title: "Apple", featured: true });
  const c = makeEvent({ id: "c", startDate: "2025-07-12T10:00:00Z", price: 5, title: "Mango" });

  it("does not mutate the input array", () => {
    const input = [a, b, c];
    const before = [...input];
    sortEvents(input, "date");
    expect(input).toEqual(before);
  });

  describe("sort by date", () => {
    it("returns events in ascending startDate order", () => {
      const result = sortEvents([a, b, c], "date");
      expect(result.map((e) => e.id)).toEqual(["b", "a", "c"]);
    });
  });

  describe("sort by price", () => {
    it("returns events cheapest first (null/free = 0)", () => {
      const result = sortEvents([a, b, c], "price");
      // b: null→0, c: 5, a: 15
      expect(result.map((e) => e.id)).toEqual(["b", "c", "a"]);
    });
  });

  describe("sort by popularity", () => {
    it("puts featured events first when no attendance counts provided", () => {
      const result = sortEvents([a, b, c], "popularity");
      expect(result[0].id).toBe("b"); // only featured event
    });

    it("uses alphabetical title order for non-featured events (no counts)", () => {
      const result = sortEvents([a, c], "popularity");
      // both non-featured: "Mango" < "Zara" alphabetically
      expect(result.map((e) => e.id)).toEqual(["c", "a"]);
    });

    it("sorts by attendance count descending when counts are provided", () => {
      // a: 50 attendees, b: 10 attendees (featured), c: 80 attendees
      const counts = { a: 50, b: 10, c: 80 };
      const result = sortEvents([a, b, c], "popularity", counts);
      expect(result.map((e) => e.id)).toEqual(["c", "a", "b"]);
    });

    it("uses featured as tie-breaker when attendance counts are equal", () => {
      // a: 10, b: 10 (featured), c: 10 → b (featured) wins tie
      const counts = { a: 10, b: 10, c: 10 };
      const result = sortEvents([a, b, c], "popularity", counts);
      expect(result[0].id).toBe("b"); // featured breaks the tie
    });

    it("falls back to featured-first when counts object has no entries for these events", () => {
      const result = sortEvents([a, b, c], "popularity", {});
      expect(result[0].id).toBe("b"); // featured first
    });
  });

  describe("sort by recent", () => {
    it("reverses the input array order", () => {
      const result = sortEvents([a, b, c], "recent");
      expect(result.map((e) => e.id)).toEqual(["c", "b", "a"]);
    });
  });

  it("returns a copy, not the same reference", () => {
    const input = [a, b, c];
    const result = sortEvents(input, "date");
    expect(result).not.toBe(input);
  });
});
