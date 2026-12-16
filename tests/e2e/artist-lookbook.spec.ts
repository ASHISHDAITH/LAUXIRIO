import { expect, test } from "@playwright/test";

test.describe("Artists and lookbook editorial pages", () => {
  test("artists page presents disciplines without inventing staff identities", async ({ page }) => {
    await page.goto("/artists");

    await expect(page.getByRole("heading", { name: "The people behind the craft." })).toBeVisible();
    await expect(page.getByRole("heading", { name: "The work, in focus." })).toBeVisible();
    const artistCards = page.locator("[data-artist-card]");
    const artistCardCount = await artistCards.count();
    expect(artistCardCount).toBeGreaterThan(0);
    await expect(artistCards.locator("h3")).toHaveCount(artistCardCount);
    await expect(page.getByRole("heading", { name: "Hair artist" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Colour artist" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Beauty artist" })).toBeVisible();
    await expect(page.getByText(/no role illustration is intended to represent an individual/i)).toBeVisible();
    await expect(page.getByText(/artist identities and credentials are pending confirmation/i)).toBeVisible();
    await expect(page.getByText("Profile in progress")).toHaveCount(0);
  });

  test("lookbook page describes artwork honestly and exposes its menu action", async ({ page }) => {
    await page.goto("/gallery");

    await expect(page.getByRole("heading", { name: "Shape. Colour. Character." })).toBeVisible();
    await expect(page.locator(".inner-hero-disclosure")).toContainText("Not client photographs or completed salon results");
    await expect(page.getByRole("link", { name: /explore services/i })).toBeVisible();
    await expect(page.locator("#lookbook")).toBeVisible();
  });
});
