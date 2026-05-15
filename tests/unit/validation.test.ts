import { describe, it, expect } from "vitest";
import {
  validateAuthInput,
  validateEventInput,
  validateEventUpdateInput,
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

  describe("validateEventUpdateInput", () => {
    it("validates partial update with only title", () => {
      const result = validateEventUpdateInput({ title: "Nuovo titolo" });
      expect(result.success).toBe(true);
      if (result.success) expect(result.data.title).toBe("Nuovo titolo");
    });

    it("validates empty body (no fields to update)", () => {
      const result = validateEventUpdateInput({});
      expect(result.success).toBe(true);
    });

    it("rejects empty title when provided", () => {
      const result = validateEventUpdateInput({ title: "" });
      expect(result.success).toBe(false);
    });

    it("rejects title over 200 chars when provided", () => {
      const result = validateEventUpdateInput({ title: "a".repeat(201) });
      expect(result.success).toBe(false);
    });

    it("rejects empty description when provided", () => {
      const result = validateEventUpdateInput({ description: "" });
      expect(result.success).toBe(false);
    });

    it("rejects description over 5000 chars", () => {
      const result = validateEventUpdateInput({ description: "a".repeat(5001) });
      expect(result.success).toBe(false);
    });

    it("rejects invalid category", () => {
      const result = validateEventUpdateInput({ category: "invalid" });
      expect(result.success).toBe(false);
    });

    it("accepts valid category", () => {
      const result = validateEventUpdateInput({ category: "musica" });
      expect(result.success).toBe(true);
      if (result.success) expect(result.data.category).toBe("musica");
    });

    it("rejects negative price", () => {
      const result = validateEventUpdateInput({ price: -5 });
      expect(result.success).toBe(false);
    });

    it("accepts null price", () => {
      const result = validateEventUpdateInput({ price: null });
      expect(result.success).toBe(true);
      if (result.success) expect(result.data.price).toBeNull();
    });

    it("rejects invalid capacity", () => {
      const result = validateEventUpdateInput({ capacity: 0 });
      expect(result.success).toBe(false);
    });

    it("collects multiple errors", () => {
      const result = validateEventUpdateInput({ title: "", category: "invalid", price: -1 });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Titolo");
        expect(result.error).toContain("Categoria");
        expect(result.error).toContain("Prezzo");
      }
    });

    it("rejects invalid startDate", () => {
      const result = validateEventUpdateInput({ startDate: "not-a-date" });
      expect(result.success).toBe(false);
    });

    it("accepts valid startDate", () => {
      const result = validateEventUpdateInput({ startDate: "2025-07-15T18:00:00Z" });
      expect(result.success).toBe(true);
    });

    it("does not require fields that are absent in the partial update", () => {
      // Only updating price should not require title, description, etc.
      const result = validateEventUpdateInput({ price: 15 });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.price).toBe(15);
        expect(result.data.title).toBeUndefined();
      }
    });
  });
});
