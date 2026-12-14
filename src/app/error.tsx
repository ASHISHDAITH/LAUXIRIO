"use client";

import Link from "next/link";
import { useEffect } from "react";
import { reportError } from "@/lib/error-reporting";

/**
 * Route-segment error boundary.
 *
 * Rendering errors inside a page are caught here instead of white-screening the
 * site. The user gets an on-brand recovery surface with two safe actions:
 * retry the segment (`reset`) or return home. Nothing is auto-retried, so an
 * error cannot spin in a loop.
 *
 * Only the server-generated `digest` is logged — never the message, stack or
 * any user data — so logs stay free of personal information.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reportError({ boundary: "route", digest: error.digest ?? null });
  }, [error]);

  return (
    <main id="main" tabIndex={-1} className="inner-page">
      <section className="inner-hero">
        <p className="eyebrow">Something went wrong</p>
        <h1>
          Let&rsquo;s regroup,
          <br />
          <em>gracefully.</em>
        </h1>
        <p>
          This section could not be displayed. You can try again, or return to the
          home page and continue from there.
        </p>
        <div
          style={{
            display: "flex",
            gap: 16,
            flexWrap: "wrap",
            marginTop: 32,
          }}
        >
          <button className="primary-button" type="button" onClick={() => reset()}>
            Try again
          </button>
          <Link className="primary-button" href="/">
            Return home
          </Link>
        </div>
      </section>
    </main>
  );
}
