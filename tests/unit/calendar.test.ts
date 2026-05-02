import { describe, it, expect } from "vitest";
import {
  generateICSFile,
  generateSingleEventICS,
  getGoogleCalendarUrl,
  getOutlookCalendarUrl,
} from "@/lib/calendar";

describe("calendar", () => {
  const testEvent = {
    id: "test-event-1",
    title: "Concerto in Piazza",
    description: "Un bellissimo concerto estivo a Forlì",
    startDate: new Date("2025-07-15T18:00:00Z"),
    endDate: new Date("2025-07-15T21:00:00Z"),
    venue: "Piazza Saffi",
    address: "Piazza Aurelio Saffi",
    city: "Forlì",
    latitude: 44.222,
    longitude: 12.041,
  };

  describe("generateICSFile", () => {
    it("generates valid iCalendar format", () => {
      const ics = generateICSFile([testEvent]);
      expect(ics).toContain("BEGIN:VCALENDAR");
      expect(ics).toContain("END:VCALENDAR");
      expect(ics).toContain("BEGIN:VEVENT");
      expect(ics).toContain("END:VEVENT");
    });

    it("includes event title", () => {
      const ics = generateICSFile([testEvent]);
      expect(ics).toContain("SUMMARY:Concerto in Piazza");
    });

    it("includes timezone info", () => {
      const ics = generateICSFile([testEvent]);
      expect(ics).toContain("TZID:Europe/Rome");
    });

    it("includes alarm", () => {
      const ics = generateICSFile([testEvent]);
      expect(ics).toContain("BEGIN:VALARM");
      expect(ics).toContain("TRIGGER:-PT2H");
    });

    it("handles multiple events", () => {
      const events = [testEvent, { ...testEvent, id: "test-2", title: "Second Event" }];
      const ics = generateICSFile(events);
      const eventCount = (ics.match(/BEGIN:VEVENT/g) || []).length;
      expect(eventCount).toBe(2);
    });
  });

  describe("generateSingleEventICS", () => {
    it("generates ICS for single event", () => {
      const ics = generateSingleEventICS(testEvent);
      expect(ics).toContain("BEGIN:VCALENDAR");
      expect(ics).toContain("Concerto in Piazza");
    });
  });

  describe("getGoogleCalendarUrl", () => {
    it("generates valid Google Calendar URL", () => {
      const url = getGoogleCalendarUrl(testEvent);
      expect(url).toContain("calendar.google.com");
      expect(url).toContain("action=TEMPLATE");
      expect(url).toContain("Concerto");
    });
  });

  describe("getOutlookCalendarUrl", () => {
    it("generates valid Outlook URL", () => {
      const url = getOutlookCalendarUrl(testEvent);
      expect(url).toContain("outlook.live.com");
      expect(url).toContain("addevent");
    });
  });
});
