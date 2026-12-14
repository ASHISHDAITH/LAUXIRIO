import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * `next/web-vitals` is mocked so the adapter can be exercised without a real
 * Next runtime. The mock records the callback the component registers.
 */
const hook = vi.hoisted(() => ({
  lastCallback: undefined as undefined | ((metric: unknown) => void),
  registrations: 0,
}));

vi.mock("next/web-vitals", () => ({
  useReportWebVitals: (callback: (metric: unknown) => void) => {
    hook.lastCallback = callback;
    hook.registrations += 1;
  },
}));

const sampleMetric = {
  name: "LCP",
  value: 1234,
  rating: "good",
  navigationType: "navigate",
};

beforeEach(() => {
  hook.lastCallback = undefined;
  hook.registrations = 0;
  vi.resetModules();
  vi.unstubAllEnvs();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("WebVitals adapter", () => {
  it("renders nothing and registers a stable callback", async () => {
    const { default: WebVitals } = await import("@/components/WebVitals");
    const first = render(<WebVitals />);
    const firstCallback = hook.lastCallback;
    expect(first.container).toBeEmptyDOMElement();
    expect(firstCallback).toBeTypeOf("function");

    first.unmount();
    render(<WebVitals />);
    // The module-scope callback must be identical across mounts, otherwise the
    // underlying hook would re-register observers on every render.
    expect(hook.lastCallback).toBe(firstCallback);
  });

  it("collects metrics but never transmits when no endpoint is configured", async () => {
    const sendBeacon = vi.fn<(url: string, body: string) => boolean>(() => true);
    Object.defineProperty(navigator, "sendBeacon", { value: sendBeacon, configurable: true });

    const { default: WebVitals } = await import("@/components/WebVitals");
    render(<WebVitals />);
    hook.lastCallback?.(sampleMetric);
    window.dispatchEvent(new Event("pagehide"));

    expect(sendBeacon).not.toHaveBeenCalled();
  });

  it("transmits a privacy-safe payload when an endpoint is configured", async () => {
    const sendBeacon = vi.fn<(url: string, body: string) => boolean>(() => true);
    Object.defineProperty(navigator, "sendBeacon", { value: sendBeacon, configurable: true });
    vi.stubEnv("NEXT_PUBLIC_WEB_VITALS_ENDPOINT", "https://metrics.example.test/vitals");

    const { default: WebVitals } = await import("@/components/WebVitals");
    render(<WebVitals />);
    hook.lastCallback?.(sampleMetric);
    hook.lastCallback?.({ name: "CLS", value: 0.05, rating: "good", navigationType: "navigate" });
    window.dispatchEvent(new Event("pagehide"));

    expect(sendBeacon).toHaveBeenCalledTimes(1);
    const [endpoint, body] = sendBeacon.mock.calls[0];
    expect(endpoint).toBe("https://metrics.example.test/vitals");

    const payload = JSON.parse(body as string) as Array<Record<string, unknown>>;
    expect(payload).toHaveLength(2);
    expect(payload[0]).toMatchObject({ name: "LCP", unit: "ms" });
    expect(payload[1]).toMatchObject({ name: "CLS", unit: "score" });
    // No personal or booking data may leave the browser.
    for (const record of payload) {
      expect(Object.keys(record).sort()).toEqual(
        ["name", "navigationType", "path", "rating", "unit", "value"].sort(),
      );
    }
  });
});
