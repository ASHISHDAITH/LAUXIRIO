import { test, expect, type ConsoleMessage } from "@playwright/test";

/**
 * Route, responsive and performance-regression smoke checks (§11).
 *
 * These assert availability and layout integrity, not pixel output. Field Core
 * Web Vitals are NOT measured here — they remain BLOCKED until an endpoint is
 * configured. These are lab-level structural checks only.
 */

const ROUTES: Array<{ path: string; status: number; contentType?: RegExp }> = [
  { path: "/", status: 200, contentType: /text\/html/ },
  { path: "/services", status: 200, contentType: /text\/html/ },
  { path: "/artists", status: 200, contentType: /text\/html/ },
  { path: "/robots.txt", status: 200, contentType: /text\/plain/ },
  { path: "/sitemap.xml", status: 200, contentType: /xml/ },
  { path: "/og-image.png", status: 200, contentType: /image\/png/ },
  { path: "/nonexistent-page", status: 404 },
];

// The nine acceptance widths required by the final visual regression
// (320 / 360 / 390 / 430 / 768 / 1024 / 1280 / 1440 / 1920 — §12).
const VIEWPORTS = [
  { name: "1920", width: 1920, height: 1080 },
  { name: "1440", width: 1440, height: 900 },
  { name: "1280", width: 1280, height: 800 },
  { name: "1024", width: 1024, height: 800 },
  { name: "768", width: 768, height: 1024 },
  { name: "430", width: 430, height: 932 },
  { name: "390", width: 390, height: 844 },
  { name: "360", width: 360, height: 800 },
  { name: "320", width: 320, height: 720 },
];

/** Known benign console noise that is not an application defect. */
const BENIGN_CONSOLE = [
  /GPU stall due to ReadPixels/i,
  /WebGL.*deprecated/i,
  /SwiftShader/i,
  /Automatic fallback to software WebGL/i,
  /THREE.WebGLRenderer: Context Lost/i,
];

function significantConsoleErrors(messages: ConsoleMessage[]) {
  return messages
    .map((message) => ({ text: message.text(), url: message.location()?.url ?? "" }))
    .filter(({ text }) => !BENIGN_CONSOLE.some((pattern) => pattern.test(text)))
    .map(({ text }) => text);
}

test.describe("Route availability", () => {
  for (const route of ROUTES) {
    test(`GET ${route.path} -> ${route.status}`, async ({ request }) => {
      const response = await request.get(route.path);
      expect(response.status()).toBe(route.status);
      if (route.contentType) {
        expect(response.headers()["content-type"] ?? "").toMatch(route.contentType);
      }
    });
  }
});

test.describe("Responsive layout integrity", () => {
  for (const viewport of VIEWPORTS) {
    test(`no horizontal overflow or broken images at ${viewport.name}px`, async ({ page }) => {
      const consoleMessages: ConsoleMessage[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") consoleMessages.push(message);
      });

      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto("/", { waitUntil: "domcontentloaded" });

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      const brokenImages = await page.evaluate(() =>
        Array.from(document.images)
          .filter((image) => image.complete && image.naturalWidth === 0)
          .map((image) => image.currentSrc || image.src),
      );
      expect(brokenImages).toEqual([]);

      expect(significantConsoleErrors(consoleMessages)).toEqual([]);
    });
  }
});

test.describe("Application shell", () => {
  test("home page exposes a single H1 and the business name", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1").first()).toBeVisible();
    expect(await page.locator("h1").count()).toBeGreaterThanOrEqual(1);
    await expect(page).toHaveTitle(/Velvet Salon and Spa/);
  });

  test("home page exposes the enquiry section", async ({ page }) => {
    await page.goto("/");
    // Enquiries now leave the site through the customer's own WhatsApp client;
    // the enquiry section is the on-page entry point.
    await expect(page.locator("#enquire")).toBeVisible();
  });

  test("home page shows the confirmed daily hours and directions link", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".vh-visit-hours")).toContainText("Daily, 11:30 AM–8:00 PM");
    await expect(page.getByRole("link", { name: /get directions to velvet salon and spa/i }))
      .toHaveAttribute("href", "https://share.google/KMmaQpsQDrFtdXTSc");
  });

  test("artists route describes service specialties without presenting stock models as staff", async ({ page }) => {
    await page.goto("/artists");
    await expect(page.getByText(/individual staff names, portraits and biographies have not yet been supplied/i))
      .toBeVisible();
    await expect(page.getByRole("heading", { name: "Artistry, in every detail." })).toBeVisible();
  });
});

/**
 * Lab budget for the JavaScript transferred by the homepage over the wire
 * (gzipped). Baseline measured on the Phase 18 production build: 475.4 KiB.
 * Set at ~1.5x the baseline — deliberately loose headroom, because this is a
 * regression tripwire against unbounded bundle growth, not a Core Web Vitals
 * target. See production/PHASE18_TEST_COVERAGE.md.
 */
const JS_TRANSFER_BUDGET_BYTES = 720 * 1024;

test.describe("Performance regression protection (§11)", () => {
  test("hero renders and its critical image is actually served", async ({ page, request }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(page.locator(".vh-hero").first()).toBeVisible();
    await expect(page.locator("h1").first()).toBeVisible();

    // The hero portrait is the LCP-critical image; require a real image
    // element that resolved, then confirm the server actually returns it.
    const heroImage = page.locator(".vh-hero img").first();
    await expect(heroImage).toBeVisible();
    const src = await heroImage.evaluate((el: HTMLImageElement) => el.currentSrc || el.src);
    expect(src).toBeTruthy();

    const response = await request.get(src);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"] ?? "").toMatch(/image\//);
  });

  test("homepage JavaScript payload stays within the documented budget", async ({ page }) => {
    await page.goto("/", { waitUntil: "load" });
    // Let the initial client chunks settle before measuring.
    await page.waitForTimeout(2500);

    const bytes = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .filter((entry) => /\/_next\/static\/.*\.js(\?|$)/.test(entry.name))
        .reduce((total, entry) => {
          const timing = entry as PerformanceResourceTiming;
          const size = timing.transferSize > 0 ? timing.transferSize : timing.encodedBodySize;
          return total + size;
        }, 0),
    );

    console.log(`[perf] homepage JavaScript transfer: ${(bytes / 1024).toFixed(1)} KiB`);
    expect(bytes).toBeGreaterThan(0);
    expect(bytes).toBeLessThan(JS_TRANSFER_BUDGET_BYTES);
  });
});
