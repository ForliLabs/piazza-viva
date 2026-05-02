import { describe, it, expect } from "vitest";
import { classifyCategory, isFuzzyDuplicate } from "@/lib/scrapers/index";

describe("scrapers", () => {
  describe("classifyCategory", () => {
    it("classifies music events", () => {
      expect(classifyCategory("Concerto jazz live al teatro")).toBe("musica");
    });

    it("classifies food events", () => {
      expect(classifyCategory("Degustazione vino e cibo romagnolo")).toBe("cibo");
    });

    it("classifies culture events", () => {
      expect(classifyCategory("Mostra d'arte contemporanea al museo")).toBe("cultura");
    });

    it("classifies sport events", () => {
      expect(classifyCategory("Torneo di calcio giovanile")).toBe("sport");
    });

    it("classifies university events", () => {
      expect(classifyCategory("Orientamento studenti università campus")).toBe("universita");
    });

    it("classifies family events", () => {
      expect(classifyCategory("Laboratorio per bambini e famiglia")).toBe("famiglia");
    });

    it("classifies tradition events", () => {
      expect(classifyCategory("Sagra tradizione popolare rievocazione")).toBe("tradizione");
    });

    it("defaults to social for ambiguous text", () => {
      expect(classifyCategory("evento generico")).toBe("social");
    });
  });

  describe("isFuzzyDuplicate", () => {
    it("detects exact duplicates", () => {
      expect(isFuzzyDuplicate("Concerto in Piazza", "Concerto in Piazza")).toBe(true);
    });

    it("detects case-insensitive duplicates", () => {
      expect(isFuzzyDuplicate("Concerto in Piazza", "concerto in piazza")).toBe(true);
    });

    it("detects similar titles", () => {
      expect(isFuzzyDuplicate("Concerto in Piazza Saffi", "Concerto in Piazza")).toBe(true);
    });

    it("rejects clearly different titles", () => {
      expect(isFuzzyDuplicate("Concerto Jazz", "Mostra d'Arte Moderna")).toBe(false);
    });
  });
});
