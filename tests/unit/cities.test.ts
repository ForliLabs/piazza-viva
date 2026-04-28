import { describe, it, expect } from "vitest";
import { getCityBySlug, getDefaultCity, getCityNameFromSlug, SUPPORTED_CITIES } from "@/lib/cities";

describe("cities", () => {
  describe("SUPPORTED_CITIES", () => {
    it("includes 4 Romagna cities", () => {
      expect(SUPPORTED_CITIES).toHaveLength(4);
    });

    it("has Forlì as first city", () => {
      expect(SUPPORTED_CITIES[0].slug).toBe("forli");
      expect(SUPPORTED_CITIES[0].name).toBe("Forlì");
    });

    it("all cities have required fields", () => {
      for (const city of SUPPORTED_CITIES) {
        expect(city.slug).toBeTruthy();
        expect(city.name).toBeTruthy();
        expect(city.latitude).toBeGreaterThan(0);
        expect(city.longitude).toBeGreaterThan(0);
        expect(city.description).toBeTruthy();
      }
    });
  });

  describe("getCityBySlug", () => {
    it("returns city for valid slug", () => {
      const city = getCityBySlug("cesena");
      expect(city?.name).toBe("Cesena");
    });

    it("returns undefined for invalid slug", () => {
      expect(getCityBySlug("bologna")).toBeUndefined();
    });
  });

  describe("getDefaultCity", () => {
    it("returns Forlì", () => {
      expect(getDefaultCity().slug).toBe("forli");
    });
  });

  describe("getCityNameFromSlug", () => {
    it("returns city name for valid slug", () => {
      expect(getCityNameFromSlug("ravenna")).toBe("Ravenna");
    });

    it("returns slug for unknown city", () => {
      expect(getCityNameFromSlug("unknown")).toBe("unknown");
    });
  });
});
