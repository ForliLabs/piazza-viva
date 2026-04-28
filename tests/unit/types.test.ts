import { describe, it, expect } from "vitest";
import {
  formatEventDateTime,
  formatPrice,
  formatEventCardDate,
  formatEventSchedule,
  getCategoryMeta,
  type EventRecord,
} from "@/lib/types";

describe("types - formatting", () => {
  describe("formatPrice", () => {
    it("returns 'Gratis' for null price", () => {
      expect(formatPrice(null)).toBe("Gratis");
    });

    it("returns 'Gratis' for zero price", () => {
      expect(formatPrice(0)).toBe("Gratis");
    });

    it("formats integer price without decimals", () => {
      expect(formatPrice(10)).toBe("€ 10");
    });

    it("formats decimal price with 2 decimals", () => {
      expect(formatPrice(15.5)).toBe("€ 15.50");
    });
  });

  describe("formatEventDateTime", () => {
    it("formats a date string in Italian", () => {
      const result = formatEventDateTime("2025-07-15T18:00:00Z");
      expect(result).toBeTruthy();
      expect(typeof result).toBe("string");
      // Should contain Italian elements
      expect(result.length).toBeGreaterThan(5);
    });
  });

  describe("formatEventCardDate", () => {
    it("returns a short formatted date", () => {
      const result = formatEventCardDate("2025-07-15T18:00:00Z");
      expect(result).toBeTruthy();
      expect(typeof result).toBe("string");
    });
  });

  describe("formatEventSchedule", () => {
    it("formats single-date event", () => {
      const event: EventRecord = {
        id: "test",
        title: "Test",
        description: "Test",
        startDate: "2025-07-15T18:00:00Z",
        venue: "Test",
        address: "Test",
        city: "Forlì",
        category: "cultura",
        organizer: "Test",
        organizerInfo: "Test",
        price: null,
        image: "Test",
        latitude: 44.222,
        longitude: 12.041,
      };
      const result = formatEventSchedule(event);
      expect(result).toBeTruthy();
    });

    it("formats multi-day event", () => {
      const event: EventRecord = {
        id: "test",
        title: "Test",
        description: "Test",
        startDate: "2025-07-15T18:00:00Z",
        endDate: "2025-07-17T21:00:00Z",
        venue: "Test",
        address: "Test",
        city: "Forlì",
        category: "cultura",
        organizer: "Test",
        organizerInfo: "Test",
        price: null,
        image: "Test",
        latitude: 44.222,
        longitude: 12.041,
      };
      const result = formatEventSchedule(event);
      expect(result).toContain("→");
    });
  });

  describe("getCategoryMeta", () => {
    it("returns metadata for all categories", () => {
      const categories = [
        "cultura", "musica", "cibo", "sport",
        "universita", "famiglia", "tradizione", "social",
      ] as const;

      for (const cat of categories) {
        const meta = getCategoryMeta(cat);
        expect(meta).toBeTruthy();
        expect(meta.label).toBeTruthy();
        expect(meta.badge).toBeTruthy();
        expect(meta.gradient).toBeTruthy();
      }
    });
  });
});
