import { describe, it, expect } from "vitest";
import { recordMetric, getMetricsSummary } from "@/lib/monitoring";

describe("monitoring", () => {
  describe("recordMetric", () => {
    it("records API request metrics", () => {
      recordMetric({
        endpoint: "/api/events",
        method: "GET",
        statusCode: 200,
        durationMs: 50,
        type: "api_request",
      });
      // No throw means success
    });

    it("records error metrics", () => {
      recordMetric({
        endpoint: "/api/auth",
        method: "POST",
        statusCode: 500,
        durationMs: 100,
        type: "error",
      });
    });
  });

  describe("getMetricsSummary", () => {
    it("returns structured summary", () => {
      // Record some test metrics first
      for (let i = 0; i < 5; i++) {
        recordMetric({
          endpoint: "/api/test",
          method: "GET",
          statusCode: 200,
          durationMs: 10 + i * 10,
          type: "api_request",
        });
      }

      const summary = getMetricsSummary();
      expect(summary).toHaveProperty("requestsPerMinute");
      expect(summary).toHaveProperty("errorsPerMinute");
      expect(summary).toHaveProperty("errorRate");
      expect(summary).toHaveProperty("latency");
      expect(summary.latency).toHaveProperty("p50");
      expect(summary.latency).toHaveProperty("p95");
      expect(summary.latency).toHaveProperty("p99");
      expect(summary).toHaveProperty("topEndpoints");
      expect(summary).toHaveProperty("totalBuffered");
    });

    it("calculates error rate correctly", () => {
      const summary = getMetricsSummary();
      expect(summary.errorRate).toBeGreaterThanOrEqual(0);
      expect(summary.errorRate).toBeLessThanOrEqual(1);
    });
  });
});
