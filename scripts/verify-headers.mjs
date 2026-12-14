#!/usr/bin/env node
/**
 * Verifies the expected production HTTP security headers on a running build.
 *
 * Checks that every required header is present with the expected value, that the
 * framework-identifying `X-Powered-By` header is absent, and that a
 * Content-Security-Policy is present (report-only or enforced).
 *
 * Usage: node scripts/verify-headers.mjs [baseUrl]
 * Exit code: 0 if every route passes, 1 otherwise.
 */

const baseUrl = (process.argv[2] ?? "http://localhost:3100").replace(/\/$/, "");

const ROUTES = [
  "/",
  "/about",
  "/services",
  "/artists",
  "/booking",
  "/robots.txt",
  "/sitemap.xml",
  "/og-image.png",
  "/nonexistent-page",
  "/api/appointments",
  "/api/nonexistent-route",
];

/**
 * Discovers one hashed production static asset (JS/CSS) from the homepage so
 * the asset responses emitted by the framework are verified too, rather than
 * only the routes declared in next.config.ts.
 */
async function discoverStaticAsset(baseUrl) {
  try {
    const res = await fetch(`${baseUrl}/`, { redirect: "manual" });
    const html = await res.text();
    const match = html.match(/\/_next\/static\/[^"'\\\s]+?\.(?:js|css)/);
    return match ? match[0] : null;
  } catch {
    return null;
  }
}

/** header -> predicate describing the expected value. */
const REQUIRED = {
  "x-content-type-options": (v) => v === "nosniff",
  "referrer-policy": (v) => v === "strict-origin-when-cross-origin",
  "x-frame-options": (v) => v === "DENY",
  "permissions-policy": (v) => /camera=\(\)/.test(v) && /geolocation=\(\)/.test(v),
  "strict-transport-security": (v) => /max-age=\d+/.test(v),
};

function hasCsp(headers) {
  return (
    headers.has("content-security-policy") ||
    headers.has("content-security-policy-report-only")
  );
}

function cspMode(headers) {
  if (headers.has("content-security-policy")) return "enforced";
  if (headers.has("content-security-policy-report-only")) return "report-only";
  return "none";
}

async function checkRoute(path) {
  const url = `${baseUrl}${path}`;
  const res = await fetch(url, { redirect: "manual" });
  const headers = res.headers;
  const failures = [];

  for (const [name, predicate] of Object.entries(REQUIRED)) {
    const value = headers.get(name);
    if (value === null) failures.push(`missing ${name}`);
    else if (!predicate(value)) failures.push(`bad ${name}="${value}"`);
  }

  if (!hasCsp(headers)) failures.push("missing Content-Security-Policy");
  if (headers.has("x-powered-by")) {
    failures.push(`X-Powered-By exposed ("${headers.get("x-powered-by")}")`);
  }

  // HSTS must stay at bare `max-age` until domain-wide HTTPS coverage (apex +
  // every subdomain) is verified. Enabling includeSubDomains/preload early can
  // lock out subdomains that are not yet HTTPS-only (§8).
  const hsts = headers.get("strict-transport-security") ?? "";
  if (/includeSubDomains/i.test(hsts)) {
    failures.push("HSTS enables includeSubDomains without verified domain-wide HTTPS");
  }
  if (/preload/i.test(hsts)) {
    failures.push("HSTS enables preload without verified domain-wide HTTPS");
  }

  return {
    path,
    status: res.status,
    cspMode: cspMode(headers),
    pass: failures.length === 0,
    failures,
  };
}

async function main() {
  console.log(`Header verification against ${baseUrl}\n`);
  const routes = [...ROUTES];
  const staticAsset = await discoverStaticAsset(baseUrl);
  if (staticAsset && !routes.includes(staticAsset)) routes.push(staticAsset);

  const results = [];
  for (const path of routes) {
    try {
      results.push(await checkRoute(path));
    } catch (error) {
      results.push({ path, status: "-", cspMode: "-", pass: false, failures: [error.message] });
    }
  }

  let failed = 0;
  for (const r of results) {
    const tag = r.pass ? "PASS" : "FAIL";
    console.log(`[${tag}] ${r.path} (status ${r.status}, CSP ${r.cspMode})`);
    for (const f of r.failures) console.log(`        - ${f}`);
    if (!r.pass) failed += 1;
  }

  console.log(`\n${results.length - failed}/${results.length} routes passed.`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error("Header verification failed:", error.message);
  process.exit(1);
});
