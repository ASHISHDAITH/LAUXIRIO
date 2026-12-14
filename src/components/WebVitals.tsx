"use client";

import { useReportWebVitals } from "next/web-vitals";

/**
 * Real-user Core Web Vitals adapter — privacy-conscious, opt-in, disabled by
 * default.
 *
 * Measurement is delegated to Next.js's built-in `useReportWebVitals`, which
 * registers Google's `web-vitals` observers (CLS/LCP/INP/FCP/TTFB) exactly once
 * per page load. No additional dependency is added; Next bundles `web-vitals`
 * itself (`next/dist/compiled/web-vitals`).
 *
 * External reporting only happens when `NEXT_PUBLIC_WEB_VITALS_ENDPOINT` is set
 * at build time. With no endpoint configured (the default), metrics are
 * collected in memory and never transmitted, so no field data is produced and
 * collection remains BLOCKED until the owner provisions an endpoint.
 *
 * Endpoint contract (documented in PHASE17_FIELD_METRICS_IMPLEMENTATION.md):
 *   Method:        POST
 *   Content-Type: application/json (sendBeacon sends text/plain; parse by body)
 *   Body:          JSON array of { name, value, unit, rating, navigationType, path }
 *   No cookies, no identifiers, no personal or booking data are included.
 */

type VitalName = "CLS" | "FCP" | "INP" | "LCP" | "TTFB";

type VitalRecord = {
  name: string;
  value: number;
  unit: "ms" | "score";
  rating: string;
  navigationType: string;
  path: string;
};

const ENDPOINT = (process.env.NEXT_PUBLIC_WEB_VITALS_ENDPOINT ?? "").trim();

const UNIT_BY_NAME: Record<VitalName, "ms" | "score"> = {
  CLS: "score",
  FCP: "ms",
  INP: "ms",
  LCP: "ms",
  TTFB: "ms",
};

const buffer: VitalRecord[] = [];
let flushScheduled = false;

function flush() {
  if (!ENDPOINT || buffer.length === 0) return;
  const body = JSON.stringify(buffer.splice(0, buffer.length));
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon(ENDPOINT, body);
    } else {
      void fetch(ENDPOINT, { body, method: "POST", keepalive: true });
    }
  } catch {
    // Telemetry must never affect the user experience.
  }
}

function scheduleFlush() {
  if (flushScheduled || typeof window === "undefined") return;
  flushScheduled = true;
  // Flush when the page is being hidden/unloaded, once LCP/INP have settled.
  window.addEventListener("pagehide", flush, { once: true });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
  });
}

// Module-scope, stable reference: Next's hook only re-registers observers if the
// callback identity changes, so keeping it constant avoids duplicate observers.
const handleMetric: Parameters<typeof useReportWebVitals>[0] = (metric) => {
  const name = metric.name as VitalName;
  buffer.push({
    name: metric.name,
    value: metric.value,
    unit: UNIT_BY_NAME[name] ?? "ms",
    rating: metric.rating ?? "",
    navigationType: metric.navigationType ?? "",
    path: typeof window !== "undefined" ? window.location.pathname : "",
  });
  scheduleFlush();
};

export default function WebVitals() {
  useReportWebVitals(handleMetric);
  return null;
}
