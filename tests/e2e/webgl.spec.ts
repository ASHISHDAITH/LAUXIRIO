import { expect, test, type ConsoleMessage, type Page } from "@playwright/test";

/**
 * WebGL lifecycle automation (§9).
 *
 * The hero scene publishes a machine-readable `data-scene-status` on
 * `.salon-scene`. Readiness (`ready`) is only declared by the application's
 * `FirstFrameSignal`, which runs inside `useFrame` (so a real frame was drawn)
 * and then waits two `requestAnimationFrame` callbacks (so the frame was
 * composited). A mounted `<canvas>` is therefore never treated as proof of
 * rendering; these tests wait on the application's own signal.
 *
 * Headless Chrome here uses SwiftShader software rendering. That is an
 * infrastructure limitation, not an application defect, so the readiness tests
 * allow a generous budget and the console allow-list filters the known
 * SwiftShader noise. Unavailability is simulated deterministically by removing
 * the WebGL context factories, so "webgl-failed" is exercised regardless of the
 * host GPU.
 */

/** Every state the scene is allowed to publish (Phase 17 contract). */
const SCENE_STATES = ["booting", "ready", "fallback", "webgl-failed", "timeout"] as const;
const SCENE_STATE_PATTERN = new RegExp(`^(?:${SCENE_STATES.join("|")})$`);

/** Known benign console noise under software rendering / context-loss tests. */
const BENIGN_CONSOLE = [
  /GPU stall due to ReadPixels/i,
  /WebGL.*deprecated/i,
  /SwiftShader/i,
  /Automatic fallback to software WebGL/i,
  /THREE.WebGLRenderer: Context Lost/i,
  /WebGLRenderer: A WebGL context could not be created/i,
];

function significantConsoleErrors(messages: ConsoleMessage[]) {
  return messages
    .map((message) => ({ text: message.text(), url: message.location()?.url ?? "" }))
    .filter(({ text }) => !BENIGN_CONSOLE.some((pattern) => pattern.test(text)))
    .map(({ text }) => text);
}

function collectConsoleErrors(page: Page) {
  const messages: ConsoleMessage[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") messages.push(message);
  });
  return messages;
}

/** Deterministically removes WebGL support so the fallback path is testable. */
async function disableWebGL(page: Page) {
  await page.addInitScript(() => {
    const proto = HTMLCanvasElement.prototype as unknown as {
      getContext: (type: string, ...rest: unknown[]) => unknown;
    };
    const original = proto.getContext;
    proto.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type.startsWith("webgl")) return null;
      return original.call(this, type, ...rest);
    };
  });
}

const scene = (page: Page) => page.locator(".salon-scene").first();

test.describe("WebGL scene lifecycle", () => {
  test("1. scene initialises and publishes a known lifecycle state", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const container = scene(page);
    await expect(container).toBeVisible();
    await expect(container).toHaveAttribute("data-scene-status", SCENE_STATE_PATTERN);
  });

  test("2. genuine first-frame readiness (not merely a canvas element)", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const container = scene(page);
    await expect(container).toHaveAttribute("data-scene-status", "ready", { timeout: 60_000 });

    // Readiness must coincide with a real, sized canvas...
    const canvas = container.locator("canvas").first();
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(0);
    expect(box?.height ?? 0).toBeGreaterThan(0);

    // ...and the static poster is hidden only once readiness is genuine.
    await expect(container.locator(".salon-scene-fallback")).toHaveClass(/is-hidden/);
  });

  test("3. screenshot capture after readiness", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const container = scene(page);
    await expect(container).toHaveAttribute("data-scene-status", "ready", { timeout: 60_000 });

    const buffer = await container.screenshot({
      path: "production/screenshots/phase18-webgl-ready.png",
    });
    // A genuinely rendered sculptural scene is not a near-empty PNG.
    expect(buffer.byteLength).toBeGreaterThan(4000);
  });

  test("4. static fallback remains when the scene has not produced a frame", async ({ page }) => {
    await disableWebGL(page);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const container = scene(page);

    // The poster is present and NOT hidden because no frame was drawn.
    const poster = container.locator(".salon-scene-fallback");
    await expect(poster).toBeVisible();
    await expect(poster).not.toHaveClass(/is-hidden/);
    await expect(container).toHaveAttribute("data-scene-status", "webgl-failed");
  });

  test("5. WebGL unavailable reports webgl-failed and an accessible status", async ({ page }) => {
    await disableWebGL(page);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const container = scene(page);

    await expect(container).toHaveAttribute("data-scene-status", "webgl-failed");
    // No canvas is mounted when WebGL is unavailable.
    expect(await container.locator("canvas").count()).toBe(0);
    // A polite status region explains the situation to assistive tech.
    const statusRegion = page.locator(".hero-scene-layer .salon-scene-status").first();
    await expect(statusRegion).toHaveAttribute("role", "status");
  });

  test("6. WebGL context loss falls back instead of leaving a dead canvas", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const container = scene(page);
    await expect(container).toHaveAttribute("data-scene-status", "ready", { timeout: 60_000 });

    await page.evaluate(() => {
      const canvas = document.querySelector(".salon-scene canvas");
      if (!canvas) throw new Error("no canvas to lose");
      canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
    });

    await expect(container).toHaveAttribute("data-scene-status", "fallback", { timeout: 15_000 });
    // The poster returns because the live scene can no longer be trusted.
    await expect(container.locator(".salon-scene-fallback")).not.toHaveClass(/is-hidden/);
  });

  test("7. desktop canvas dimensions track the container; mobile uses static fallback", async ({ page }) => {
    const desktopWidths = [1440, 900];

    for (const width of desktopWidths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/", { waitUntil: "domcontentloaded" });

      const container = scene(page);
      await expect(container).toHaveAttribute("data-scene-status", "ready", {
        timeout: 60_000,
      });

      const dims = await page.evaluate(() => {
        const canvas = document.querySelector<HTMLCanvasElement>(".salon-scene canvas");
        const host = document.querySelector<HTMLElement>(".salon-scene");
        if (!canvas || !host) return null;

        const canvasRect = canvas.getBoundingClientRect();
        const hostRect = host.getBoundingClientRect();

        return {
          cssWidth: canvasRect.width,
          cssHeight: canvasRect.height,
          backingWidth: canvas.width,
          backingHeight: canvas.height,
          hostWidth: hostRect.width,
        };
      });

      expect(dims, `desktop dimensions at ${width}px`).not.toBeNull();
      if (!dims) continue;

      expect(dims.cssWidth).toBeGreaterThan(0);
      expect(dims.cssHeight).toBeGreaterThan(0);
      expect(dims.cssWidth).toBeLessThanOrEqual(dims.hostWidth + 1);
      expect(dims.backingWidth).toBeGreaterThanOrEqual(Math.floor(dims.cssWidth) - 1);
      expect(dims.backingHeight).toBeGreaterThan(0);
    }

    // The application deliberately disables the 3D scene below 821px.
    // Verify that the static fallback is present and no WebGL canvas is mounted.
    for (const width of [768, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/", { waitUntil: "domcontentloaded" });

      const container = scene(page);
      await expect(container).toBeVisible();
      await expect(container).toHaveAttribute("data-scene-status", "fallback");
      await expect(container.locator("canvas")).toHaveCount(0);
      await expect(container.locator(".salon-scene-unavailable")).toHaveCount(1);
    }
  });
  test("8. reduced motion still reaches readiness without layout breakage", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors = collectConsoleErrors(page);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const container = scene(page);
    await expect(container).toHaveAttribute("data-scene-status", "ready", { timeout: 60_000 });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    expect(significantConsoleErrors(errors)).toEqual([]);
  });

  test("9. no significant console errors during scene initialisation", async ({ page }) => {
    const errors = collectConsoleErrors(page);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const container = scene(page);
    await expect(container).toHaveAttribute("data-scene-status", "ready", { timeout: 60_000 });
    // Allow the frame loop to run briefly so late renderer errors surface.
    await page.waitForTimeout(1500);
    expect(significantConsoleErrors(errors)).toEqual([]);
  });

  test("10. repeated mount/unmount cleanup does not leak or accumulate errors", async ({ page }) => {
    // Repeated hardware-scene initialisation is expensive under SwiftShader, and
    // this test runs after nine earlier WebGL tests in the same browser process.
    // Give it a deliberately generous budget rather than assuming fresh-process
    // throughput (see production/PHASE18_WEBGL_AUTOMATION.md).
    test.setTimeout(300_000);
    const errors = collectConsoleErrors(page);

    // The first mount must genuinely render: readiness is only published after a
    // real frame is drawn and composited.
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(scene(page)).toHaveAttribute("data-scene-status", "ready", {
      timeout: 90_000,
    });

    for (let cycle = 0; cycle < 2; cycle += 1) {
      // Navigating away must fully tear the scene down — no leaked container and
      // no leaked canvas left in the document.
      await page.goto("/services", { waitUntil: "domcontentloaded" });
      await expect(page.locator(".salon-scene")).toHaveCount(0);
      await expect(page.locator(".salon-scene canvas")).toHaveCount(0);

      // Re-mounting produces exactly one fresh scene. It must reach a terminal
      // lifecycle state; under software rasterisation a repeat initialisation
      // can legitimately settle on the scene's own `timeout` fallback once the
      // software renderer can no longer produce a frame inside the 8s budget.
      // Both `ready` and `timeout` are terminal — what must never happen is a
      // duplicated/leaked scene, an unbounded `booting`, or an error.
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await expect(page.locator(".salon-scene")).toHaveCount(1);
      await expect(scene(page)).toHaveAttribute("data-scene-status", /ready|timeout/, {
        timeout: 120_000,
      });
    }

    expect(significantConsoleErrors(errors)).toEqual([]);
  });
});
