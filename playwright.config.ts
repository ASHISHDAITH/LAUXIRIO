import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright configuration for browser-level checks (accessibility + WebGL).
 *
 * Uses the locally installed Google Chrome (`channel: "chrome"`) rather than a
 * downloaded browser, so no extra browser payload is required. The production
 * server is started automatically against the existing `.next` build and is
 * reused if one is already listening.
 */
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3100";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 30_000 },
  reporter: [["list"]],
  use: {
    baseURL,
    channel: "chrome",
    headless: true,
    ignoreHTTPSErrors: true,
    trace: "off",
    screenshot: "off",
    launchOptions: {
      args: [
        // Allow software WebGL in headless environments without a GPU, so a
        // missing GPU is not mistaken for an application rendering defect.
        "--enable-unsafe-swiftshader",
        "--use-angle=swiftshader",
      ],
    },
  },
  projects: [
    {
      name: "desktop-chrome",
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
  ],
  webServer: process.env.PLAYWRIGHT_SKIP_WEBSERVER
    ? undefined
    : {
        command: "npm run start -- -p 3100",
        url: baseURL,
        reuseExistingServer: true,
        timeout: 120_000,
      },
});
