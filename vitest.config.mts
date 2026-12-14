import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

/**
 * Vitest configuration for the Velvet Salon and Spa test suite.
 *
 * - jsdom by default, so component tests behave like a browser.
 * - Server/route tests opt out with the `// @vitest-environment node` pragma.
 * - `@/` resolves to `src/`, mirroring the tsconfig path alias.
 *
 * Scope is deliberately limited to `tests/unit` and `tests/integration`.
 * Browser-level checks live in Playwright (`tests/e2e`).
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: [
      "tests/unit/**/*.test.{ts,tsx}",
      "tests/integration/**/*.test.{ts,tsx}",
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      reportsDirectory: "./coverage",
      include: ["src/**/*.{ts,tsx}"],
      // Wiring/entry files with no testable branch logic of their own.
      exclude: [
        "src/app/**/layout.tsx",
        "src/app/**/page.tsx",
        "src/app/**/route.tsx",
        "src/config/**",
        "src/**/*.d.ts",
      ],
    },
  },
});
