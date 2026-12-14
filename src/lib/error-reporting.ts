/**
 * Provider-neutral error reporting adapter.
 *
 * One isomorphic entry point, `reportError`, used by the route and global error
 * boundaries (and available to API routes). It is intentionally DISABLED BY
 * DEFAULT: no data leaves the process unless the server environment variable
 * `ERROR_REPORTING_ENDPOINT` is set by the operator.
 *
 * Privacy: only a boundary label, the server-generated `digest`, the optional
 * route and a timestamp are ever transmitted. The error message, stack trace,
 * request body and any user data are never read or sent. When no endpoint is
 * configured the function only writes a minimal local line (boundary + digest)
 * via `console.error`.
 *
 * Safety: reporting must never affect the user experience, so every failure is
 * swallowed and the outbound call is bounded by `AbortSignal.timeout(3000)`.
 * The module is isomorphic — it is imported by client error boundaries — so the
 * environment variable is read lazily at call time and external reporting is
 * skipped entirely in the browser (`typeof window !== "undefined"`).
 */

export type ErrorBoundary = "route" | "global" | "api";

export type ErrorReportContext = {
  digest?: string | null;
  boundary: ErrorBoundary;
  route?: string;
  error?: unknown;
};

/**
 * Reports an error safely. Never throws, never blocks, never transmits when
 * unconfigured. Safe to call from client and server components.
 */
export function reportError(context: ErrorReportContext): void {
  const digest = context.digest ?? null;
  const route = context.route ?? null;

  // Always leave a minimal, PII-free breadcrumb. Never the message or stack.
  if (typeof console !== "undefined" && typeof console.error === "function") {
    console.error(
      `[error-report] boundary=${context.boundary} digest=${digest ?? "none"}`,
    );
  }

  // External reporting is server-only so client boundaries never attempt it,
  // and disabled unless an endpoint is explicitly configured.
  if (typeof window !== "undefined") return;
  const endpoint = (process.env.ERROR_REPORTING_ENDPOINT ?? "").trim();
  if (!endpoint) return;

  const token = (process.env.ERROR_REPORTING_TOKEN ?? "").trim();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const payload = {
    boundary: context.boundary,
    digest,
    route,
    timestamp: new Date().toISOString(),
  };

  try {
    void fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(3_000),
    }).catch(() => {
      // Swallow transport failures: telemetry must not surface to the caller.
    });
  } catch {
    // Never throw from telemetry.
  }
}
