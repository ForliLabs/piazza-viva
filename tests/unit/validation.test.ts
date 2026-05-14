import { describe, it, expect } from "vitest";
import {
  validateAuthInput,
  validateEventInput,
  validateCheckoutInput,
  validateCommentInput,
  validateSearchQuery,
  validateReportInput,
  validateProfileInput,
  validateVenueInput,
  validateVerificationInput,
  validateId,
} from "@/lib/validation";

describe("validation", () => {
  describe("validateAuthInput", () => {
    it("validates login with valid data", () => {
      const result = validateAuthInput({ action: "login", email: "test@example.com", password: "password123" });
      expect(result.success).toBe(true);
    });

    it("rejects invalid email", () => {
      const result = validateAuthInput({ action: "login", email: "not-email", password: "password123" });
      expect(result.success).toBe(false);
    });

    it("rejects missing password", () => {
      const result = validateAuthInput({ action: "login", email: "test@example.com", password: "" });
      expect(result.success).toBe(false);
    });

    it("validates register with all fields", () => {
      const result = validateAuthInput({ action: "register", email: "test@example.com", password: "Password123", name: "Mario Rossi" });
      expect(result.success).toBe(true);
      if (result.success) expect(result.data.name).toBe("Mario Rossi");
    });

    it("rejects register without name", () => {
      const result = validateAuthInput({ action: "register", email: "test@example.com", password: "Password123" });
      expect(result.success).toBe(false);
    });

    it("rejects weak register passwords", () => {
      const result = validateAuthInput({ action: "register", email: "test@example.com", password: "password123", name: "Mario Rossi" });
      expect(result.success).toBe(false);
    });

    it("accepts organizer registration role", () => {
      const result = validateAuthInput({ action: "register", email: "org@example.com", password: "Password123", name: "Team Viva", role: "organizer" });
      expect(result.success).toBe(true);
      if (result.success) expect(result.data.role).toBe("organizer");
    });

    it("rejects privileged registration roles", () => {
      const result = validateAuthInput({ action: "register", email: "admin@example.com", password: "Password123", name: "Admin", role: "admin" });
      expect(result.success).toBe(false);
    });

    it("validates logout", () => {
      const result = validateAuthInput({ action: "logout" });
      expect(result.success).toBe(true);
    });

    it("rejects invalid action", () => {
      const result = validateAuthInput({ action: "invalid" });
      expect(result.success).toBe(false);
    });

    it("normalizes email to lowercase", () => {
      const result = validateAuthInput({ action: "login", email: "Test@Example.COM", password: "password123" });
      expect(result.success).toBe(true);
      if (result.success) expect(result.data.email).toBe("test@example.com");
    });
  });

  describe("validateEventInput", () => {
    const validEvent = {
      title: "Concerto in Piazza",
      description: "Un bellissimo concerto estivo",
      startDate: "2025-07-15T18:00:00Z",
      venue: "Piazza Saffi",
      address: "Piazza Aurelio Saffi, Forlì",
      category: "musica",
    };

    it("validates correct event data", () => {
      const result = validateEventInput(validEvent);
      expect(result.success).toBe(true);
    });

    it("rejects missing title", () => {
      const result = validateEventInput({ ...validEvent, title: "" });
      expect(result.success).toBe(false);
    });

    it("rejects invalid category", () => {
      const result = validateEventInput({ ...validEvent, category: "invalid" });
      expect(result.success).toBe(false);
    });

    it("rejects negative price", () => {
      const result = validateEventInput({ ...validEvent, price: -5 });
      expect(result.success).toBe(false);
    });

    it("accepts null price", () => {
      const result = validateEventInput({ ...validEvent, price: null });
      expect(result.success).toBe(true);
    });

    it("rejects title longer than 200 chars", () => {
      const result = validateEventInput({ ...validEvent, title: "a".repeat(201) });
      expect(result.success).toBe(false);
    });
  });

  describe("validateCheckoutInput", () => {
    it("validates correct checkout data", () => {
      const result = validateCheckoutInput({
        eventId: "evt-123",
        eventTitle: "Concert",
        name: "Mario",
        email: "mario@example.com",
        type: "general",
        price: 15,
      });
      expect(result.success).toBe(true);
    });

    it("rejects missing event ID", () => {
      const result = validateCheckoutInput({ eventId: "", name: "Mario", email: "mario@example.com", price: 10 });
      expect(result.success).toBe(false);
    });

    it("rejects invalid email", () => {
      const result = validateCheckoutInput({ eventId: "evt-123", name: "Mario", email: "bad", price: 10 });
      expect(result.success).toBe(false);
    });
  });

  describe("validateCommentInput", () => {
    it("validates correct comment", () => {
      const result = validateCommentInput({ eventId: "evt-123", text: "Bel evento!" });
      expect(result.success).toBe(true);
    });

    it("rejects empty text", () => {
      const result = validateCommentInput({ eventId: "evt-123", text: "" });
      expect(result.success).toBe(false);
    });

    it("rejects text over 2000 chars", () => {
      const result = validateCommentInput({ eventId: "evt-123", text: "a".repeat(2001) });
      expect(result.success).toBe(false);
    });
  });

  describe("validateSearchQuery", () => {
    it("validates normal query", () => {
      const result = validateSearchQuery("concerto jazz");
      expect(result.success).toBe(true);
    });

    it("rejects empty query", () => {
      const result = validateSearchQuery("");
      expect(result.success).toBe(false);
    });

    it("rejects query over 200 chars", () => {
      const result = validateSearchQuery("a".repeat(201));
      expect(result.success).toBe(false);
    });
  });

  describe("validateReportInput", () => {
    it("validates correct report", () => {
      const result = validateReportInput({ eventId: "evt-123", category: "spam" });
      expect(result.success).toBe(true);
    });

    it("rejects invalid category", () => {
      const result = validateReportInput({ eventId: "evt-123", category: "invalid" });
      expect(result.success).toBe(false);
    });
  });

  describe("validateProfileInput", () => {
    it("validates name update", () => {
      const result = validateProfileInput({ name: "Mario Rossi" });
      expect(result.success).toBe(true);
    });

    it("rejects name over 100 chars", () => {
      const result = validateProfileInput({ name: "a".repeat(101) });
      expect(result.success).toBe(false);
    });

    it("rejects bio over 500 chars", () => {
      const result = validateProfileInput({ bio: "a".repeat(501) });
      expect(result.success).toBe(false);
    });
  });

  describe("validateVenueInput", () => {
    it("validates correct venue", () => {
      const result = validateVenueInput({
        name: "Piazza Saffi",
        address: "Centro storico",
        latitude: 44.222,
        longitude: 12.041,
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid latitude", () => {
      const result = validateVenueInput({
        name: "Test",
        address: "Test",
        latitude: 100,
        longitude: 12,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("validateVerificationInput", () => {
    it("validates correct verification", () => {
      const result = validateVerificationInput({
        documentType: "partita_iva",
        documentUrl: "https://example.com/doc.pdf",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid document type", () => {
      const result = validateVerificationInput({
        documentType: "invalid",
        documentUrl: "https://example.com",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("validateId", () => {
    it("validates normal ID", () => {
      const result = validateId("clr1234567890");
      expect(result.success).toBe(true);
    });

    it("rejects empty ID", () => {
      expect(validateId("").success).toBe(false);
      expect(validateId(null).success).toBe(false);
    });

    it("rejects path traversal", () => {
      expect(validateId("../etc/passwd").success).toBe(false);
      expect(validateId("id/../../secret").success).toBe(false);
    });
  });
});
