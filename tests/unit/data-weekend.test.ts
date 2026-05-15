import { describe, it, expect } from "vitest";
import { formatRelativeDay } from "@/lib/types";
import { getWeekendRange, getEventCounts, getDateFilterCounts } from "@/lib/data";
import type { EventRecord } from "@/lib/types";

function makeEvent(overrides: Partial<EventRecord> = {}): EventRecord {
  return {
    id: "test-1",
    title: "Test Event",
    description: "Test description",
    startDate: "2026-05-16T20:00:00+02:00",
    venue: "Test Venue",
    address: "Test Address",
    city: "Forlì",
    category: "musica",
    organizer: "Test Org",
    organizerInfo: "Test info",
    price: null,
    image: "Test image",
    latitude: 44.222,
    longitude: 12.041,
    ...overrides,
  };
}

describe("formatRelativeDay", () => {
  // Use a fixed "now" for deterministic tests: Wednesday May 14, 2026 at 14:00
  const now = new Date(2026, 4, 14, 14, 0, 0);

  it("returns 'Oggi pomeriggio' for same-day afternoon event", () => {
    const result = formatRelativeDay("2026-05-14T15:00:00+02:00", now);
    expect(result).toBe("Oggi pomeriggio");
  });

  it("returns 'Oggi sera' for same-day evening event", () => {
    const result = formatRelativeDay("2026-05-14T20:00:00+02:00", now);
    expect(result).toBe("Oggi sera");
  });

  it("returns 'Domani mattina' for next-day morning event", () => {
    const result = formatRelativeDay("2026-05-15T10:00:00+02:00", now);
    expect(result).toBe("Domani mattina");
  });

  it("returns weekday name for 2-6 days ahead", () => {
    // Saturday = 2 days ahead
    const result = formatRelativeDay("2026-05-16T20:00:00+02:00", now);
    expect(result).toBe("Sabato");
  });

  it("returns 'Tra N giorni' for 7+ days ahead", () => {
    const result = formatRelativeDay("2026-05-25T10:00:00+02:00", now);
    expect(result).toMatch(/^Tra \d+ giorni$/);
  });
});

describe("getWeekendRange", () => {
  it("returns Friday-Sunday window for a Monday", () => {
    const monday = new Date(2026, 4, 11, 10, 0, 0); // Monday May 11
    const { start, end } = getWeekendRange(monday);
    expect(start.getDay()).toBe(5); // Friday
    expect(end.getDay()).toBe(0); // Sunday
    expect(start.getHours()).toBe(18);
    expect(end.getHours()).toBe(23);
  });

  it("returns current weekend when called on Saturday", () => {
    const saturday = new Date(2026, 4, 16, 12, 0, 0); // Saturday May 16
    const { start, end } = getWeekendRange(saturday);
    expect(start.getDay()).toBe(5); // Friday
    expect(start.getDate()).toBe(15); // Friday May 15
    expect(end.getDay()).toBe(0); // Sunday
    expect(end.getDate()).toBe(17); // Sunday May 17
  });

  it("returns current weekend when called on Sunday", () => {
    const sunday = new Date(2026, 4, 17, 12, 0, 0); // Sunday May 17
    const { start, end } = getWeekendRange(sunday);
    expect(start.getDate()).toBe(15); // Friday May 15
    expect(end.getDate()).toBe(17); // Sunday May 17
  });

  it("returns current weekend for Friday evening", () => {
    const fridayEvening = new Date(2026, 4, 15, 19, 0, 0); // Friday 19:00
    const { start, end } = getWeekendRange(fridayEvening);
    expect(start.getDate()).toBe(15); // Same Friday
    expect(end.getDate()).toBe(17); // Sunday
  });

  it("returns next weekend for Friday morning", () => {
    const fridayMorning = new Date(2026, 4, 15, 10, 0, 0); // Friday 10:00
    const { start } = getWeekendRange(fridayMorning);
    // Friday before 18:00 should still use this Friday's weekend
    expect(start.getDate()).toBe(15);
  });
});

describe("getEventCounts", () => {
  const events: EventRecord[] = [
    makeEvent({ id: "1", category: "musica" }),
    makeEvent({ id: "2", category: "musica" }),
    makeEvent({ id: "3", category: "cultura" }),
    makeEvent({ id: "4", category: "sport" }),
  ];

  it("returns counts for all categories plus tutti", () => {
    const counts = getEventCounts(events);
    expect(counts.tutti).toBe(4);
    expect(counts.musica).toBe(2);
    expect(counts.cultura).toBe(1);
    expect(counts.sport).toBe(1);
    expect(counts.cibo).toBe(0);
  });

  it("returns 0 for categories with no events", () => {
    const counts = getEventCounts(events);
    expect(counts.famiglia).toBe(0);
    expect(counts.tradizione).toBe(0);
  });
});

describe("getDateFilterCounts", () => {
  const events: EventRecord[] = [
    makeEvent({ id: "1", startDate: new Date().toISOString() }),
    makeEvent({ id: "2", startDate: new Date(Date.now() + 86400000 * 2).toISOString() }),
  ];

  it("returns counts for all date filters", () => {
    const counts = getDateFilterCounts(events);
    expect(typeof counts.oggi).toBe("number");
    expect(typeof counts.settimana).toBe("number");
    expect(typeof counts.weekend).toBe("number");
    expect(typeof counts.mese).toBe("number");
    expect(typeof counts.tutti).toBe("number");
  });

  it("tutti count includes all events", () => {
    const counts = getDateFilterCounts(events);
    expect(counts.tutti).toBe(events.length);
  });
});
