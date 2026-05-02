import { describe, it, expect } from "vitest";
import {
  logger,
  generateRequestId,
  recordApiMetric,
  getApiMetrics,
  trackError,
  getRecentErrors,
  getUptimeSeconds,
} from "@/lib/observability";

describe("observability", () => {
  describe("generateRequestId", () => {
    it("generates unique IDs", () => {
      const id1 = generateRequestId();
      const id2 = generateRequestId();
      expect(id1).not.toBe(id2);
    });

    it("generates 16-char hex strings", () => {
      const id = generateRequestId();
      expect(id).toMatch(/^[a-f0-9]{16}$/);
    });
  });

  describe("recordApiMetric & getApiMetrics", () => {
    it("records and retrieves metrics", () => {
      recordApiMetric("/api/observability-test", 42, false);
      const metrics = getApiMetrics();
      const testMetric = metrics.find((m) => m.endpoint === "/api/observability-test");
      expect(testMetric).toBeTruthy();
      expect(testMetric?.count).toBeGreaterThanOrEqual(1);
    });

    it("tracks errors separately", () => {
      recordApiMetric("/api/error-test", 500, true);
      const metrics = getApiMetrics();
      const testMetric = metrics.find((m) => m.endpoint === "/api/error-test");
      expect(testMetric?.errorRate).toBeGreaterThan(0);
    });
  });

  describe("trackError & getRecentErrors", () => {
    it("tracks errors and returns them", () => {
      const id = trackError("Test error message", { endpoint: "/api/test" });
      expect(id).toBeTruthy();
      const errors = getRecentErrors(5);
      expect(errors.length).toBeGreaterThanOrEqual(1);
      expect(errors.some((e) => e.id === id)).toBe(true);
    });

    it("tracks Error objects", () => {
      const id = trackError(new Error("Error object test"));
      expect(id).toBeTruthy();
    });
  });

  describe("getUptimeSeconds", () => {
    it("returns positive uptime", () => {
      const uptime = getUptimeSeconds();
      expect(uptime).toBeGreaterThanOrEqual(0);
    });
  });

  describe("logger", () => {
    it("has all log levels", () => {
      expect(typeof logger.debug).toBe("function");
      expect(typeof logger.info).toBe("function");
      expect(typeof logger.warn).toBe("function");
      expect(typeof logger.error).toBe("function");
    });
  });
});
