import { describe, expect, it } from "vitest";
import {
  getPasswordPolicyMessage,
  getPasswordRuleStatuses,
  isStrongPassword,
  PASSWORD_MIN_LENGTH,
} from "@/lib/password-policy";

describe("password policy", () => {
  it("accepts strong passwords", () => {
    expect(isStrongPassword("Password123")).toBe(true);
  });

  it("rejects passwords that miss required rules", () => {
    expect(isStrongPassword("password123")).toBe(false);
    expect(getPasswordPolicyMessage("short")).toContain(String(PASSWORD_MIN_LENGTH));
  });

  it("returns rule statuses for UI checklists", () => {
    const rules = getPasswordRuleStatuses("Password123");
    expect(rules.every((rule) => rule.met)).toBe(true);
    expect(rules).toHaveLength(4);
  });
});
