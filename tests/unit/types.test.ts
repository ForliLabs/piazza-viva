import { describe, it, expect } from "vitest";
import {
  formatEventDateTime,
  formatPrice,
  formatEventCardDate,
  formatEventSchedule,
  getCategoryMeta,
  formatRelativeDay,
  getRelativeDayVariant,
  relativeDayBadgeStyles,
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

describe("types - relative day helpers", () => {
  /**
   * All dates use explicit UTC values. The implementation converts to
   * Europe/Rome (UTC+2 in July / UTC+1 in winter) internally, so results
   * are stable regardless of the server's local timezone.
   *
   * Reference "now": 2025-07-09T14:00:00Z = Wednesday 16:00 Rome (pomeriggio)
   */
  const now = new Date("2025-07-09T14:00:00Z");

  /**
   * Build a test date at `offsetDays` from 2025-07-09 at `hourUTC` UTC.
   * In Europe/Rome (UTC+2 in July) the Rome hour is hourUTC + 2.
   */
  function makeDate(offsetDays: number, hourUTC = 14): string {
    const d = new Date("2025-07-09T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + offsetDays);
    d.setUTCHours(hourUTC, 0, 0, 0);
    return d.toISOString();
  }

  describe("formatRelativeDay", () => {
    // 14:00 UTC = 16:00 Rome → pomeriggio
    it("returns 'Oggi pomeriggio' for today at 14:00 UTC (16:00 Rome)", () => {
      expect(formatRelativeDay(makeDate(0, 14), now)).toBe("Oggi pomeriggio");
    });

    // 09:00 UTC = 11:00 Rome → mattina
    it("returns 'Oggi mattina' for today at 09:00 UTC (11:00 Rome)", () => {
      expect(formatRelativeDay(makeDate(0, 9), now)).toBe("Oggi mattina");
    });

    // 20:00 UTC = 22:00 Rome → sera
    it("returns 'Oggi sera' for today at 20:00 UTC (22:00 Rome)", () => {
      expect(formatRelativeDay(makeDate(0, 20), now)).toBe("Oggi sera");
    });

    it("returns 'Domani pomeriggio' for tomorrow", () => {
      expect(formatRelativeDay(makeDate(1, 14), now)).toBe("Domani pomeriggio");
    });

    it("returns Italian day name for +3 days (within 6-day window)", () => {
      const label = formatRelativeDay(makeDate(3, 18), now);
      // Should be a day name, not "Tra N giorni"
      expect(label).not.toMatch(/Tra \d+ giorni/);
      expect(label.length).toBeGreaterThan(0);
    });

    it("returns 'Tra N giorni' for events more than 6 days away", () => {
      const label = formatRelativeDay(makeDate(10, 14), now);
      expect(label).toBe("Tra 10 giorni");
    });

    it("returns 'Concluso' for past events", () => {
      expect(formatRelativeDay(makeDate(-1, 14), now)).toBe("Concluso");
    });

    it("returns 'Concluso' for events several days in the past", () => {
      expect(formatRelativeDay(makeDate(-7, 14), now)).toBe("Concluso");
    });

    /**
     * Timezone-stability regression test.
     *
     * 2025-07-09T23:30:00Z = 01:30 on July 10 in Rome (UTC+2).
     * An event at 2025-07-10T02:00:00Z = 04:00 Rome July 10 is "Oggi mattina"
     * when evaluated with the Rome-relative "now".
     *
     * A UTC-only implementation would see now=July 9 and event=July 10 and
     * wrongly return "Domani mattina".  The Rome-aware implementation returns
     * "Oggi mattina" because both dates fall on July 10 in Italy.
     */
    it("is timezone-stable: handles dates that cross midnight in UTC but not in Rome", () => {
      const nowRome10 = new Date("2025-07-09T23:30:00Z"); // Rome: 01:30 July 10
      const eventRome10 = "2025-07-10T02:00:00.000Z";     // Rome: 04:00 July 10 (mattina)
      expect(formatRelativeDay(eventRome10, nowRome10)).toBe("Oggi mattina");
    });

    /**
     * Inverse: event at 2025-07-09T22:30:00Z = 00:30 Rome July 10, now = 2025-07-09T14:00Z = 16:00 Rome July 9.
     * UTC-only: both on July 9 → "Oggi".  Rome-aware: event is on July 10 → "Domani".
     */
    it("is timezone-stable: event that is tomorrow in Rome but same UTC day", () => {
      const nowRomeJul9 = new Date("2025-07-09T14:00:00Z");  // Rome: 16:00 July 9
      const eventRomeJul10 = "2025-07-09T22:30:00.000Z";     // Rome: 00:30 July 10 (sera → 00:30 is mattina)
      expect(formatRelativeDay(eventRomeJul10, nowRomeJul9)).toBe("Domani mattina");
    });
  });

  describe("getRelativeDayVariant", () => {
    it("returns 'today' for today", () => {
      expect(getRelativeDayVariant(makeDate(0), now)).toBe("today");
    });

    it("returns 'tomorrow' for tomorrow", () => {
      expect(getRelativeDayVariant(makeDate(1), now)).toBe("tomorrow");
    });

    it("returns 'week' for 3 days from now", () => {
      expect(getRelativeDayVariant(makeDate(3), now)).toBe("week");
    });

    it("returns 'week' for 6 days from now", () => {
      expect(getRelativeDayVariant(makeDate(6), now)).toBe("week");
    });

    it("returns 'future' for 7+ days from now", () => {
      expect(getRelativeDayVariant(makeDate(7), now)).toBe("future");
    });

    it("returns 'past' for yesterday", () => {
      expect(getRelativeDayVariant(makeDate(-1), now)).toBe("past");
    });

    it("is timezone-stable: event that crosses midnight — today in Rome but tomorrow UTC", () => {
      // now = 2025-07-09T23:30Z (Rome: 01:30 July 10), event = 2025-07-10T02:00Z (Rome: 04:00 July 10)
      const nowRome10 = new Date("2025-07-09T23:30:00Z");
      expect(getRelativeDayVariant("2025-07-10T02:00:00.000Z", nowRome10)).toBe("today");
    });
  });

  describe("relativeDayBadgeStyles", () => {
    it("has styles for all variants", () => {
      const variants = ["today", "tomorrow", "week", "future", "past"] as const;
      for (const v of variants) {
        expect(relativeDayBadgeStyles[v]).toBeTruthy();
        expect(typeof relativeDayBadgeStyles[v]).toBe("string");
      }
    });

    it("today uses emerald colour", () => {
      expect(relativeDayBadgeStyles.today).toContain("emerald");
    });

    it("tomorrow uses sky colour", () => {
      expect(relativeDayBadgeStyles.tomorrow).toContain("sky");
    });

    it("past uses muted zinc style", () => {
      expect(relativeDayBadgeStyles.past).toContain("zinc");
    });
  });
});
