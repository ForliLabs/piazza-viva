import { describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  })),
}));

vi.mock("@/lib/db", () => ({ prisma: {} }));

import { createPasswordHash, verifyPassword } from "@/lib/auth";

describe("auth password hashing", () => {
  it("creates a salt:hash pair", () => {
    const stored = createPasswordHash("super-secret");
    const [salt, hash] = stored.split(":");

    expect(salt).toHaveLength(32);
    expect(hash).toHaveLength(128);
  });

  it("verifies the correct password", () => {
    const stored = createPasswordHash("super-secret");
    expect(verifyPassword("super-secret", stored)).toBe(true);
  });

  it("rejects the wrong password", () => {
    const stored = createPasswordHash("super-secret");
    expect(verifyPassword("wrong-password", stored)).toBe(false);
  });

  it("rejects malformed stored hashes", () => {
    expect(verifyPassword("super-secret", "invalid-format")).toBe(false);
  });
});
