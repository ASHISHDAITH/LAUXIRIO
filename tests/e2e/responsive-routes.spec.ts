import { test, expect, type ConsoleMessage } from "@playwright/test";

/**
 * §12 final responsive regression: every public route at all nine acceptance
 * widths.
 *
 * For each route × width this asserts:
 * - the route returns HTTP 200 (no broken routes);
 * - no horizontal overflow (scrollWidth - innerWidth <= 1px);
 * - no broken/blank images (no `complete && naturalWidth === 0`);
 * - no significant console errors (benign GPU/WebGL noise is excluded);
 * - no uncaught page exceptions and no React hydration errors.
 *
 * This is a lab/structural check only. It does not measure field Core Web
 * Vitals and does not perform screen-reader interaction.
 */

const ROUTES = [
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

// The nine acceptance widths required by §12.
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
] as const;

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

test.describe("Final responsive regression (9 widths x routes)", () => {
  for (const viewport of VIEWPORTS) {
    for (const route of ROUTES) {
      test(`${route} @ ${viewport.name}px`, async ({ page }) => {
        const consoleMessages: ConsoleMessage[] = [];
        const pageErrors: string[] = [];
        page.on("console", (message) => {
          if (message.type() === "error") consoleMessages.push(message);
        });
        page.on("pageerror", (error) => pageErrors.push(error.message));

        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        const response = await page.goto(route, { waitUntil: "domcontentloaded" });
        expect(response?.status(), `${route} should return 200`).toBe(200);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `horizontal overflow at ${route} @ ${viewport.name}px`).toBeLessThanOrEqual(1);

        const brokenImages = await page.evaluate(() =>
          Array.from(document.images)
            .filter((image) => image.complete && image.naturalWidth === 0)
            .map((image) => image.currentSrc || image.src),
        );
        expect(brokenImages, `broken images at ${route} @ ${viewport.name}px`).toEqual([]);

        const significant = significantConsoleErrors(consoleMessages);
        expect(significant, `console errors at ${route} @ ${viewport.name}px`).toEqual([]);
        expect(pageErrors, `page exceptions at ${route} @ ${viewport.name}px`).toEqual([]);

        const hydrationErrors = consoleMessages
          .map((message) => message.text())
          .filter((text) => /hydrat/i.test(text));
        expect(hydrationErrors, `hydration errors at ${route} @ ${viewport.name}px`).toEqual([]);
      });
    }
  }
});
