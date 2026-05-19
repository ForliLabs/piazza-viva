import { describe, it, expect } from "vitest";
import {
  parseRecurrenceRule,
  parseFlexibleRecurrenceRule,
  buildRecurrenceRule,
  generateSeriesDates,
  generateSeriesDatesFromRule,
  getRecurrenceLabel,
  getNextInstanceDate,
  describeRecurrenceRule,
} from "@/lib/recurrence";

describe("recurrence", () => {
  describe("parseRecurrenceRule", () => {
    it("parses weekly rule", () => {
      const result = parseRecurrenceRule("FREQ=WEEKLY;COUNT=10");
      expect(result).toEqual({ frequency: "weekly", count: 10 });
    });

    it("parses biweekly rule", () => {
      const result = parseRecurrenceRule("FREQ=WEEKLY;INTERVAL=2;COUNT=6");
      expect(result).toEqual({ frequency: "biweekly", count: 6 });
    });

    it("parses monthly rule", () => {
      const result = parseRecurrenceRule("FREQ=MONTHLY;COUNT=12");
      expect(result).toEqual({ frequency: "monthly", count: 12 });
    });

    it("returns null for empty string", () => {
      expect(parseRecurrenceRule("")).toBeNull();
    });

    it("defaults COUNT to 12", () => {
      const result = parseRecurrenceRule("FREQ=WEEKLY");
      expect(result?.count).toBe(12);
    });
  });

  describe("parseFlexibleRecurrenceRule", () => {
    it("parses supported custom rules", () => {
      expect(parseFlexibleRecurrenceRule("FREQ=DAILY;INTERVAL=3;COUNT=5")).toEqual({
        frequency: "daily",
        interval: 3,
        count: 5,
      });
    });

    it("returns null for unsupported frequencies", () => {
      expect(parseFlexibleRecurrenceRule("FREQ=YEARLY;COUNT=2")).toBeNull();
    });
  });

  describe("buildRecurrenceRule", () => {
    it("builds weekly rule", () => {
      expect(buildRecurrenceRule("weekly", 10)).toBe("FREQ=WEEKLY;COUNT=10");
    });

    it("builds biweekly rule", () => {
      expect(buildRecurrenceRule("biweekly", 6)).toBe("FREQ=WEEKLY;INTERVAL=2;COUNT=6");
    });

    it("builds monthly rule", () => {
      expect(buildRecurrenceRule("monthly", 12)).toBe("FREQ=MONTHLY;COUNT=12");
    });
  });

  describe("generateSeriesDates", () => {
    const start = new Date("2025-07-01T18:00:00Z");
    const end = new Date("2025-07-01T21:00:00Z");

    it("generates weekly instances", () => {
      const dates = generateSeriesDates(start, end, "weekly", 4);
      expect(dates).toHaveLength(4);
      expect(dates[1].startDate.getTime() - dates[0].startDate.getTime()).toBe(7 * 24 * 60 * 60 * 1000);
    });

    it("generates biweekly instances", () => {
      const dates = generateSeriesDates(start, end, "biweekly", 3);
      expect(dates).toHaveLength(3);
      expect(dates[1].startDate.getTime() - dates[0].startDate.getTime()).toBe(14 * 24 * 60 * 60 * 1000);
    });

    it("preserves duration for events with end date", () => {
      const dates = generateSeriesDates(start, end, "weekly", 2);
      const duration = end.getTime() - start.getTime();
      expect(dates[1].endDate!.getTime() - dates[1].startDate.getTime()).toBe(duration);
    });

    it("handles null end date", () => {
      const dates = generateSeriesDates(start, null, "weekly", 2);
      expect(dates[0].endDate).toBeNull();
      expect(dates[1].endDate).toBeNull();
    });

    it("caps at 52 instances", () => {
      const dates = generateSeriesDates(start, end, "weekly", 100);
      expect(dates).toHaveLength(52);
    });
  });

  describe("generateSeriesDatesFromRule", () => {
    it("supports custom weekly intervals", () => {
      const start = new Date("2025-07-01T18:00:00Z");
      const end = new Date("2025-07-01T21:00:00Z");
      const dates = generateSeriesDatesFromRule(start, end, "FREQ=WEEKLY;INTERVAL=3;COUNT=3");

      expect(dates).toHaveLength(3);
      expect(dates[1].startDate.getTime() - dates[0].startDate.getTime()).toBe(21 * 24 * 60 * 60 * 1000);
    });
  });

  describe("getRecurrenceLabel", () => {
    it("returns Italian labels", () => {
      expect(getRecurrenceLabel("weekly")).toBe("Ogni settimana");
      expect(getRecurrenceLabel("biweekly")).toBe("Ogni due settimane");
      expect(getRecurrenceLabel("monthly")).toBe("Ogni mese");
    });
  });

  describe("describeRecurrenceRule", () => {
    it("creates a human readable label", () => {
      expect(describeRecurrenceRule("FREQ=WEEKLY;INTERVAL=2;COUNT=8")).toBe("Ogni due settimane · 8 date");
    });
  });

  describe("getNextInstanceDate", () => {
    it("returns the next future date", () => {
      const future = new Date(Date.now() + 86400000).toISOString();
      const past = new Date(Date.now() - 86400000).toISOString();
      const result = getNextInstanceDate([{ startDate: past }, { startDate: future }]);
      expect(result).toBe(future);
    });

    it("returns null when all dates are in the past", () => {
      const past = new Date(Date.now() - 86400000).toISOString();
      expect(getNextInstanceDate([{ startDate: past }])).toBeNull();
    });
  });
});
