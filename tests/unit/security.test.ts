import { describe, it, expect } from "vitest";
import {
  checkRateLimit,
  sanitizeHtml,
  sanitizeInput,
  sanitizeObject,
  generateCsrfToken,
  deriveCsrfToken,
  validateCsrfToken,
  checkBruteForce,
  recordFailedLogin,
  recordSuccessfulLogin,
  getClientIP,
  isSameOriginRequest,
  RATE_LIMITS,
} from "@/lib/security";

describe("security", () => {
  describe("rate limiting", () => {
    it("allows requests under limit", () => {
      const result = checkRateLimit("test-allow-1", { windowMs: 60000, maxRequests: 10 });
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(9);
    });

    it("blocks requests over limit", () => {
      const key = "test-block-" + Date.now();
      const config = { windowMs: 60000, maxRequests: 3 };
      checkRateLimit(key, config);
      checkRateLimit(key, config);
      checkRateLimit(key, config);
      const result = checkRateLimit(key, config);
      expect(result.allowed).toBe(false);
      expect(result.remaining).toBe(0);
    });

    it("tracks remaining correctly", () => {
      const key = "test-remaining-" + Date.now();
      const config = { windowMs: 60000, maxRequests: 5 };
      const r1 = checkRateLimit(key, config);
      const r2 = checkRateLimit(key, config);
      expect(r1.remaining).toBe(4);
      expect(r2.remaining).toBe(3);
    });

    it("has predefined rate limit configs", () => {
      expect(RATE_LIMITS.general.maxRequests).toBe(100);
      expect(RATE_LIMITS.auth.maxRequests).toBe(10);
      expect(RATE_LIMITS.payment.maxRequests).toBe(5);
      expect(RATE_LIMITS.api.maxRequests).toBe(1000);
    });
  });

  describe("sanitization", () => {
    it("escapes HTML entities", () => {
      expect(sanitizeHtml('<script>alert("xss")</script>')).toBe(
        "&lt;script&gt;alert(&quot;xss&quot;)&lt;&#x2F;script&gt;"
      );
    });

    it("sanitizes input by removing dangerous content", () => {
      expect(sanitizeInput('<img onerror=alert(1)>')).toBe("img alert(1)");
      expect(sanitizeInput("javascript:alert(1)")).toBe("alert(1)");
      expect(sanitizeInput("normal text")).toBe("normal text");
    });

    it("sanitizes object string values", () => {
      const obj = { name: "<script>xss</script>", age: 25 };
      const result = sanitizeObject(obj);
      expect(result.name).not.toContain("<script>");
      expect(result.age).toBe(25);
    });

    it("trims whitespace from input", () => {
      expect(sanitizeInput("  hello world  ")).toBe("hello world");
    });
  });

  describe("CSRF", () => {
    it("generates tokens", () => {
      const token = generateCsrfToken();
      expect(token).toBeTruthy();
      expect(token.length).toBe(64);
    });

    it("derives deterministic CSRF token from session", () => {
      const session = "test-session-token";
      const t1 = deriveCsrfToken(session);
      const t2 = deriveCsrfToken(session);
      expect(t1).toBe(t2);
    });

    it("validates matching CSRF tokens", () => {
      const session = "test-session-" + Date.now();
      const csrf = deriveCsrfToken(session);
      expect(validateCsrfToken(csrf, session)).toBe(true);
    });

    it("rejects mismatched CSRF tokens", () => {
      expect(validateCsrfToken("invalid", "session")).toBe(false);
    });

    it("rejects null tokens", () => {
      expect(validateCsrfToken(null, "session")).toBe(false);
      expect(validateCsrfToken("token", null)).toBe(false);
    });
  });

  describe("brute force protection", () => {
    it("allows first attempt", () => {
      const result = checkBruteForce("new-ip-" + Date.now());
      expect(result.allowed).toBe(true);
    });

    it("locks after 5 failed attempts", () => {
      const ip = "brute-force-" + Date.now();
      for (let i = 0; i < 5; i++) {
        recordFailedLogin(ip);
      }
      const result = checkBruteForce(ip);
      expect(result.allowed).toBe(false);
      expect(result.retryAfterMs).toBeGreaterThan(0);
    });

    it("resets on successful login", () => {
      const ip = "reset-test-" + Date.now();
      for (let i = 0; i < 3; i++) recordFailedLogin(ip);
      recordSuccessfulLogin(ip);
      const result = checkBruteForce(ip);
      expect(result.allowed).toBe(true);
    });
  });

  describe("request origin checks", () => {
    it("accepts same-origin requests", () => {
      const req = new Request("https://piazzaviva.test/api/auth", {
        headers: { origin: "https://piazzaviva.test" },
      });
      expect(isSameOriginRequest(req)).toBe(true);
    });

    it("rejects cross-origin requests", () => {
      const req = new Request("https://piazzaviva.test/api/auth", {
        headers: { origin: "https://evil.example" },
      });
      expect(isSameOriginRequest(req)).toBe(false);
    });
  });

  describe("client IP extraction", () => {
    it("extracts from x-forwarded-for", () => {
      const req = new Request("http://localhost", {
        headers: { "x-forwarded-for": "1.2.3.4, 5.6.7.8" },
      });
      expect(getClientIP(req)).toBe("1.2.3.4");
    });

    it("extracts from x-real-ip", () => {
      const req = new Request("http://localhost", {
        headers: { "x-real-ip": "9.8.7.6" },
      });
      expect(getClientIP(req)).toBe("9.8.7.6");
    });

    it("returns unknown when no IP headers", () => {
      const req = new Request("http://localhost");
      expect(getClientIP(req)).toBe("unknown");
    });
  });
});
