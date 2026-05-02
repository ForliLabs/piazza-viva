import { describe, it, expect } from "vitest";
import {
  getAnonymousOnboardingState,
  getProfileCompletionPercentage,
  getFeatureGates,
} from "@/lib/onboarding";

describe("onboarding", () => {
  describe("getAnonymousOnboardingState", () => {
    it("does not show prompts for new users", () => {
      const state = getAnonymousOnboardingState(0, []);
      expect(state.shouldShowSoftPrompt).toBe(false);
      expect(state.shouldShowInterestPicker).toBe(false);
    });

    it("shows soft prompt after threshold views", () => {
      const state = getAnonymousOnboardingState(3, []);
      expect(state.shouldShowSoftPrompt).toBe(true);
    });

    it("shows interest picker after higher threshold", () => {
      const state = getAnonymousOnboardingState(5, []);
      expect(state.shouldShowInterestPicker).toBe(true);
    });

    it("does not show prompts when interests already set", () => {
      const state = getAnonymousOnboardingState(10, ["musica", "cibo"]);
      expect(state.shouldShowSoftPrompt).toBe(false);
      expect(state.shouldShowInterestPicker).toBe(false);
    });
  });

  describe("getProfileCompletionPercentage", () => {
    it("returns 25% for email only", () => {
      expect(getProfileCompletionPercentage({ email: "test@test.com" })).toBe(25);
    });

    it("returns 50% for email + name", () => {
      expect(getProfileCompletionPercentage({ email: "test@test.com", name: "Mario" })).toBe(50);
    });

    it("returns 75% for email + name + bio", () => {
      expect(getProfileCompletionPercentage({ email: "test@test.com", name: "Mario", bio: "Ciao!" })).toBe(75);
    });

    it("returns 100% for all fields", () => {
      expect(getProfileCompletionPercentage({
        email: "test@test.com",
        name: "Mario",
        bio: "Ciao!",
        interests: "musica,cibo",
      })).toBe(100);
    });
  });

  describe("getFeatureGates", () => {
    it("gates features for users without interests", () => {
      const gates = getFeatureGates({ email: "test@test.com", name: "Mario" });
      expect(gates.recommendations).toBe(false);
      expect(gates.digest).toBe(false);
      expect(gates.social).toBe(true);
    });

    it("unlocks recommendations with interests", () => {
      const gates = getFeatureGates({ email: "test@test.com", name: "Mario", interests: "musica" });
      expect(gates.recommendations).toBe(true);
      expect(gates.digest).toBe(true);
    });

    it("restricts features for anonymous users", () => {
      const gates = getFeatureGates({ email: "test@test.com" });
      expect(gates.social).toBe(false);
      expect(gates.notifications).toBe(false);
      expect(gates.createEvent).toBe(false);
    });
  });
});
