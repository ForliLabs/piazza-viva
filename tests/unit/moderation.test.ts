import { describe, expect, it } from "vitest";
import {
  EVENT_REJECTION_CATEGORIES,
  getEventRejectionCategoryLabel,
  isEventRejectionCategory,
} from "@/lib/moderation";

describe("moderation helpers", () => {
  it("exposes the admin rejection presets", () => {
    expect(EVENT_REJECTION_CATEGORIES.map((category) => category.value)).toContain("missing_details");
    expect(EVENT_REJECTION_CATEGORIES.map((category) => category.value)).toContain("other");
  });

  it("validates supported rejection categories", () => {
    expect(isEventRejectionCategory("duplicate")).toBe(true);
    expect(isEventRejectionCategory("not-real")).toBe(false);
  });

  it("returns human labels and safe fallback", () => {
    expect(getEventRejectionCategoryLabel("policy_violation")).toBe("Contenuto non conforme");
    expect(getEventRejectionCategoryLabel("unknown")).toBe("Altro");
  });
});
