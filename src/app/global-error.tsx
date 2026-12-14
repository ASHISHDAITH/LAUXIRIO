"use client";

import Link from "next/link";
import { useEffect } from "react";
import { reportError } from "@/lib/error-reporting";

/**
 * Root error boundary.
 *
 * `global-error.tsx` replaces the root layout when an error is thrown in the
 * layout itself, so it must render its own `<html>` and `<body>` and cannot rely
 * on the app's global stylesheet or React context. Everything here is therefore
 * self-contained and inline-styled to match the dark editorial palette
 * (obsidian / porcelain / antique bronze) without depending on a stylesheet
 * that may have failed to load.
 *
 * As with the segment boundary, only the `digest` is logged, and no automatic
 * retry is attempted.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reportError({ boundary: "global", digest: error.digest ?? null });
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#11110f",
          color: "#f4efe7",
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          padding: "48px 24px",
        }}
      >
        <main id="main" tabIndex={-1} style={{ maxWidth: 520, textAlign: "center" }}>
          <p
            style={{
              textTransform: "uppercase",
              letterSpacing: "0.22em",
              fontSize: 12,
              color: "#c8a878",
              margin: "0 0 16px",
            }}
          >
            Velvet Salon and Spa
          </p>
          <h1
            style={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontWeight: 500,
              fontSize: 34,
              lineHeight: 1.15,
              margin: "0 0 16px",
            }}
          >
            We are restoring the experience.
          </h1>
          <p style={{ color: "#cfc7bb", lineHeight: 1.6, margin: "0 0 28px" }}>
            Something interrupted the page. Please try again, or return to the home
            page.
          </p>
          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <button
              type="button"
              onClick={() => reset()}
              style={{
                padding: "12px 24px",
                borderRadius: 999,
                border: "1px solid #9c8061",
                background: "#9c8061",
                color: "#11110f",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            <Link
              href="/"
              style={{
                padding: "12px 24px",
                borderRadius: 999,
                border: "1px solid #9c8061",
                color: "#f4efe7",
                textDecoration: "none",
              }}
            >
              Return home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
