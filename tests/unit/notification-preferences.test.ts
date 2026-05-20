import { describe, expect, it } from "vitest";
import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_CHANNELS,
  getDefaultNotificationPreference,
} from "@/notification-preferences";

describe("notification preference metadata", () => {
  it("covers the supported channels and categories", () => {
    expect(NOTIFICATION_CHANNELS.map((channel) => channel.value)).toEqual(["in_app", "email", "push"]);
    expect(NOTIFICATION_CATEGORIES.map((category) => category.value)).toContain("digest");
  });

  it("returns sensible defaults for enabled and disabled combinations", () => {
    expect(getDefaultNotificationPreference("email", "tickets")).toMatchObject({
      enabled: true,
      frequency: "instant",
    });
    expect(getDefaultNotificationPreference("push", "social")).toMatchObject({
      enabled: false,
      frequency: "instant",
    });
    expect(getDefaultNotificationPreference("email", "digest")).toMatchObject({
      enabled: true,
      frequency: "weekly",
    });
  });
});
