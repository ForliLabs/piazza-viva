import { describe, it, expect } from "vitest";
import { getCategoryFallbackImage } from "@/lib/category-images";

describe("getCategoryFallbackImage", () => {
  const allCategories = [
    "cultura", "musica", "cibo", "sport",
    "universita", "famiglia", "tradizione", "social",
  ] as const;

  it("returns a path for every category", () => {
    for (const cat of allCategories) {
      const result = getCategoryFallbackImage(cat);
      expect(result).toBeTruthy();
      expect(result).toContain("/images/categories/");
      expect(result).toMatch(/\.svg$/);
    }
  });

  it("is deterministic — same category+id always returns the same result", () => {
    const a = getCategoryFallbackImage("musica", "event-1");
    const b = getCategoryFallbackImage("musica", "event-1");
    expect(a).toBe(b);
  });

  it("returns different images for different categories", () => {
    const cultura = getCategoryFallbackImage("cultura");
    const musica = getCategoryFallbackImage("musica");
    expect(cultura).not.toBe(musica);
  });

  it("returns the category-specific SVG", () => {
    for (const cat of allCategories) {
      const result = getCategoryFallbackImage(cat);
      expect(result).toBe(`/images/categories/${cat}.svg`);
    }
  });
});
