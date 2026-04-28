import { test, expect } from "@playwright/test";

test.describe("Homepage", () => {
  test("displays the PiazzaViva header", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("text=PiazzaViva")).toBeVisible();
  });

  test("navigates to events page", async ({ page }) => {
    await page.goto("/");
    await page.click("text=Eventi");
    await expect(page).toHaveURL(/\/events/);
  });

  test("navigates to calendar page", async ({ page }) => {
    await page.goto("/");
    await page.click("text=Calendario");
    await expect(page).toHaveURL(/\/calendar/);
  });
});

test.describe("Events listing", () => {
  test("shows event cards", async ({ page }) => {
    await page.goto("/events");
    // Should have at least a heading for events
    await expect(page.locator("h1, h2").first()).toBeVisible();
  });
});

test.describe("API Health Check", () => {
  test("returns health status", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.status).toBeDefined();
    expect(data.checks).toBeDefined();
    expect(data.checks.database).toBeDefined();
  });
});

test.describe("Auth flow", () => {
  test("shows login page", async ({ page }) => {
    await page.goto("/auth/login");
    await expect(page.locator("text=Accedi")).toBeVisible();
  });

  test("shows register page", async ({ page }) => {
    await page.goto("/auth/register");
    await expect(page.locator("text=Registrati")).toBeVisible();
  });
});
