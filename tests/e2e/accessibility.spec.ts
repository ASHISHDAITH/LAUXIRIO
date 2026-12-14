import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Automated accessibility checks (§5) targeting WCAG 2.2 AA.
 *
 * These are *automated* findings only. They cannot replace manual review of
 * focus order, screen-reader announcement quality, cognitive load or content
 * meaning. The distinction is recorded in
 * production/PHASE18_ACCESSIBILITY_AUTOMATION.md.
 */

/** WCAG 2.0 A/AA, 2.1 A/AA and 2.2 AA rule tags. */
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/**
 * Public routes discovered in the repository: the SEO route manifest
 * (src/config/seo-routes.json) plus draft journal previews.
 */
const PUBLIC_ROUTES = [
  "/",
  "/about",
  "/services",
  "/gallery",
  "/artists",
  "/experience",
  "/journal",
  "/contact",
  "/privacy",
] as const;

const JOURNAL_PREVIEWS = [
  "/journal/a-guide-to-dimensional-colour",
  "/journal/make-a-precision-cut-your-own",
  "/journal/a-considered-approach-to-texture",
] as const;

type AxeSummary = {
  id: string;
  impact: string | null;
  help: string;
  nodes: Array<{ target: string; detail: string }>;
};

async function analyze(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  return results.violations.map<AxeSummary>((violation) => ({
    id: violation.id,
    impact: violation.impact ?? null,
    help: violation.help,
    nodes: violation.nodes.map((node) => ({
      target: node.target.join(" "),
      detail: node.any[0]?.message ?? node.all[0]?.message ?? "",
    })),
  }));
}

async function settle(page: Page) {
  // Let fonts, images and client hydration settle so axe inspects final markup.
  await page.waitForLoadState("networkidle").catch(() => undefined);
}

test.describe("Accessibility (WCAG 2.2 AA)", () => {
  for (const route of PUBLIC_ROUTES) {
    test(`${route} has no automated accessibility violations`, async ({ page }) => {
      await page.goto(route);
      await settle(page);
      const violations = await analyze(page);
      expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
    });
  }

  for (const route of JOURNAL_PREVIEWS) {
    test(`${route} has no automated accessibility violations`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await settle(page);
      const violations = await analyze(page);
      expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
    });
  }
});

test.describe("Keyboard operability and focus visibility", () => {
  test("home page: primary navigation and links are reachable by Tab", async ({ page }) => {
    await page.goto("/");
    await settle(page);

    const seen: string[] = [];
    for (let index = 0; index < 12; index += 1) {
      await page.keyboard.press("Tab");
      const descriptor = await page.evaluate(() => {
        const element = document.activeElement as HTMLElement | null;
        if (!element || element === document.body) return null;
        return {
          tag: element.tagName.toLowerCase(),
          name: (
            element.getAttribute("aria-label") ??
            element.textContent ??
            ""
          )
            .trim()
            .slice(0, 60),
        };
      });
      if (descriptor) seen.push(`${descriptor.tag}:${descriptor.name}`);
    }

    // Headings and links must not swallow the tab order entirely; we expect to
    // reach real interactive elements.
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.some((entry) => entry.startsWith("a:") || entry.startsWith("button:"))).toBe(true);
  });

  test("contact page exposes labelled enquiry controls", async ({ page }) => {
    await page.goto("/contact");
    await settle(page);

    const unlabelled = await page.evaluate(() => {
      const controls = Array.from(
        document.querySelectorAll<HTMLElement>("input, select, textarea"),
      );
      return controls
        .filter((control) => {
          const id = control.getAttribute("id");
          const hasWrappingLabel = Boolean(control.closest("label"));
          const hasAriaLabel = Boolean(control.getAttribute("aria-label"));
          const hasAriaLabelledBy = Boolean(control.getAttribute("aria-labelledby"));
          const hasForLabel = id ? Boolean(document.querySelector(`label[for="${id}"]`)) : false;
          return !hasWrappingLabel && !hasAriaLabel && !hasAriaLabelledBy && !hasForLabel;
        })
        .map((control) => control.outerHTML.slice(0, 120));
    });

    expect(unlabelled).toEqual([]);
  });
});

test.describe("Reduced motion", () => {
  test("home page honours prefers-reduced-motion without layout breakage", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await settle(page);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    const violations = await analyze(page);
    expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
  });
});

test.describe("Document structure", () => {
  test("each public route has exactly one main landmark and one h1", async ({ page }) => {
    for (const route of ["/", "/services", "/artists", "/contact"]) {
      await page.goto(route);
      await settle(page);
      const counts = await page.evaluate(() => ({
        main: document.querySelectorAll("main").length,
        h1: document.querySelectorAll("h1").length,
      }));
      expect(counts.main, `${route} main landmarks`).toBe(1);
      expect(counts.h1, `${route} h1 count`).toBe(1);
    }
  });
});
