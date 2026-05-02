import { describe, it, expect } from "vitest";
import {
  getCommissionRate,
  generateFatturaData,
} from "@/lib/stripe-connect";

describe("stripe-connect", () => {
  describe("getCommissionRate", () => {
    it("returns default rate of 5%", () => {
      expect(getCommissionRate()).toBe(0.05);
    });

    it("returns custom rate when provided", () => {
      expect(getCommissionRate(0.03)).toBe(0.03);
    });

    it("returns tier-based rate for verified", () => {
      expect(getCommissionRate(null, "verified")).toBe(0.03);
    });

    it("returns tier-based rate for municipal_partner", () => {
      expect(getCommissionRate(null, "municipal_partner")).toBe(0.02);
    });

    it("returns tier-based rate for featured_partner", () => {
      expect(getCommissionRate(null, "featured_partner")).toBe(0.02);
    });

    it("custom rate overrides tier rate", () => {
      expect(getCommissionRate(0.01, "verified")).toBe(0.01);
    });

    it("returns default for unknown tier", () => {
      expect(getCommissionRate(null, "unknown")).toBe(0.05);
    });
  });

  describe("generateFatturaData", () => {
    it("generates valid fattura structure", () => {
      const payout = {
        amount: 100,
        commission: 5,
        netAmount: 95,
        createdAt: new Date("2025-07-15"),
        description: "Test payout",
      };
      const organizer = { name: "Test Org", email: "org@test.com" };

      const fattura = generateFatturaData(payout, organizer);
      expect(fattura.tipo).toBe("fattura_elettronica");
      expect(fattura.formato).toBe("FPA12");
      expect(fattura.cedente.denominazione).toBe("PiazzaViva S.r.l.");
      expect(fattura.cessionario.denominazione).toBe("Test Org");
      expect(fattura.datiGenerali.importoTotale).toBe(5);
      expect(fattura.datiGenerali.iva).toBe(1.1); // 22% of 5
    });

    it("calculates IVA correctly", () => {
      const payout = {
        amount: 200,
        commission: 10,
        netAmount: 190,
        createdAt: new Date(),
      };
      const fattura = generateFatturaData(payout, { name: "Org", email: "org@test.com" });
      expect(fattura.datiGenerali.iva).toBe(2.2); // 22% of 10
    });
  });
});
