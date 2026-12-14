import Link from "next/link";

// Keep this recovery route out of instant prerendering: the root layout reads
// request-backed site settings, which Next.js 16 requires to be streamed or blocked.
export const instant = false;

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="inner-page">
      <section className="inner-hero">
        <p className="eyebrow">404 / Page unavailable</p>
        <h1>Nothing here,<br /><em>yet.</em></h1>
        <Link className="primary-button" href="/" style={{ marginTop: 32, width: "fit-content" }}>Return home</Link>
      </section>
    </main>
  );
}
