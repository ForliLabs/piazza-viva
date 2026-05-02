import { describe, it, expect } from "vitest";
import {
  TIER_LABELS,
  TIER_BADGES,
  getTierFeatures,
} from "@/lib/verification";
import type { VerificationTier } from "@/lib/verification";

describe("verification", () => {
  describe("TIER_LABELS", () => {
    it("has labels for all tiers", () => {
      expect(TIER_LABELS.unverified).toBe("Non verificato");
      expect(TIER_LABELS.verified).toBe("Verificato");
      expect(TIER_LABELS.municipal_partner).toBe("Partner Comunale");
      expect(TIER_LABELS.featured_partner).toBe("Partner Premium");
    });
  });

  describe("TIER_BADGES", () => {
    it("has badges for all tiers", () => {
      const tiers: VerificationTier[] = ["unverified", "verified", "municipal_partner", "featured_partner"];
      for (const tier of tiers) {
        expect(TIER_BADGES[tier]).toBeDefined();
      }
    });

    it("verified tier has checkmark icon", () => {
      expect(TIER_BADGES.verified.icon).toBe("✓");
    });
  });

  describe("getTierFeatures", () => {
    it("unverified has no features", () => {
      const features = getTierFeatures("unverified");
      expect(features.prioritySearch).toBe(false);
      expect(features.verifiedBadge).toBe(false);
    });

    it("verified has basic features", () => {
      const features = getTierFeatures("verified");
      expect(features.prioritySearch).toBe(true);
      expect(features.verifiedBadge).toBe(true);
      expect(features.analyticsApi).toBe(false);
    });

    it("featured_partner has all features", () => {
      const features = getTierFeatures("featured_partner");
      expect(features.prioritySearch).toBe(true);
      expect(features.analyticsApi).toBe(true);
      expect(features.customBranding).toBe(true);
      expect(features.verifiedBadge).toBe(true);
      expect(features.prioritySupport).toBe(true);
    });

    it("municipal_partner has most features", () => {
      const features = getTierFeatures("municipal_partner");
      expect(features.customBranding).toBe(true);
      expect(features.prioritySupport).toBe(true);
    });
  });
});
