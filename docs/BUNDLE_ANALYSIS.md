# Next.js bundle analysis

The production site uses Next.js 16.4.6 with Turbopack. Use the built-in Turbopack bundle analyzer rather than the Webpack-only `@next/bundle-analyzer` plugin.

## Run locally

After installing the repository's locked dependencies:

```bash
npm run bundle:analyze
```

The command writes a static analysis report to:

```text
.next/diagnostics/analyze/
```

To open the interactive analyzer locally instead of writing static output, run:

```bash
npx next experimental-analyze
```

The analyzer can filter by route, client/server environment and asset type, and can trace the import chain that caused a module to be included. Use those import chains to identify the exact client boundary or dependency before changing imports.

## GitHub Actions artifact

The `Bundle analysis` workflow runs on pull requests that change application source, dependencies or Next configuration, and can also be started manually. It uploads `next-bundle-analysis-{run number}` from `.next/diagnostics/analyze/` for 14 days.

Review the route-specific **client** graph first for mobile pages. Distinguish:
- shared modules that are intentionally used on multiple routes;
- modules pulled into a client graph through a `use client` boundary;
- code that belongs only to a route or interaction and can be deferred;
- server-only modules that do not contribute to browser JavaScript.

Do not remove dependencies or split components based only on package names or Lighthouse unused-byte estimates. Verify the import chain and preserve the existing interaction, accessibility and booking behavior.

## Evidence prompting the analyzer

- Lighthouse run #27 (after PR #17) recorded two shared script requests on Services and Contact: `3iz8_hoapa1o_.js` at 72,142 transferred bytes and `3_jzbrqr3_lqg.js` at 46,058 bytes. The unused-JavaScript estimate was 75,266 bytes on both routes.
- Run #29 (after PR #18) still recorded the same two chunk URLs and transfer sizes. The unused-JavaScript estimates varied to 98,624 bytes on Services and 98,567 bytes on Contact.
- The prefetch change did not demonstrate a reduction in those shared chunk byte counts. Lighthouse lab coverage estimates can vary, so the later unused-byte estimate is not attributed to that change without module-level evidence.

These are local, simulated Lighthouse lab runs, not production traffic or field Core Web Vitals. The analyzer report is intended to identify the code behind the shared chunks before another optimization is attempted.

## References

- Next.js package bundling: https://nextjs.org/docs/app/guides/package-bundling
- Next.js CLI reference: https://nextjs.org/docs/app/api-reference/cli/next

The built-in analyzer is experimental in Next.js; review the official documentation for the version pinned by `package.json`.
