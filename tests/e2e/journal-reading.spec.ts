import { expect, test } from "@playwright/test";

const articleSlugs = [
  "a-guide-to-dimensional-colour",
  "make-a-precision-cut-your-own",
  "a-considered-approach-to-texture",
] as const;

test.describe("Journal reading experience", () => {
  test("index identifies the notes as unpublished previews", async ({ page }) => {
    await page.goto("/journal");
    await expect(page.getByRole("heading", { name: "Notes on hair & beauty." })).toBeVisible();
    await expect(page.getByRole("heading", { name: "A little more to consider." })).toBeVisible();
    await expect(page.getByText(/every note remains a draft until the salon approves it/i)).toBeVisible();
    await expect(page.locator(".journal-featured")).toBeVisible();
    await expect(page.locator(".journal-grid article")).toHaveCount(2);
    await expect(page.getByRole("link", { name: /discuss it with the salon/i })).toHaveAttribute("href", "/contact");
  });

  for (const slug of articleSlugs) {
    test(`/${slug} exposes section navigation and draft status`, async ({ page }) => {
      await page.goto(`/journal/${slug}`);
      await expect(page.getByRole("navigation", { name: "In this preview" })).toBeVisible();
      await expect(page.locator(".article-meta-status")).toContainText("Draft");
      const links = page.getByRole("navigation", { name: "In this preview" }).getByRole("link");
      const count = await links.count();
      expect(count).toBeGreaterThan(0);

      for (let index = 0; index < count; index += 1) {
        const href = await links.nth(index).getAttribute("href");
        expect(href).toMatch(/^#journal-section-\d+$/);
        await expect(page.locator(href!)).toHaveCount(1);
      }

      await expect(page.getByRole("link", { name: /back to all notes/i })).toHaveAttribute("href", "/journal");
      await expect(page.getByRole("heading", { name: "Related notes" })).toBeVisible();
    });
  }
});
