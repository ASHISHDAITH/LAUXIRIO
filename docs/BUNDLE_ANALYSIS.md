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

## PR #19 module-graph finding

The first Turbopack analyzer snapshot for the shared dynamic `/[slug]` route identifies `next/dist/client/image-component.js` as a separate client output of 141,777 source bytes / 46,835 compressed bytes. The route graph references the Next Image component through the inner-page hero and the service/lookbook explorers. This is consistent with the approximately 46 KiB shared script request seen in the Lighthouse route runs, although the hash-to-request correlation is not a direct proof of identity across separate builds.

PR #20 tests `getImageProps()` for those inner-route image placements. It retains the optimizer-generated `srcSet`, `sizes`, quality and local/remote image-loader behavior while rendering native `img` elements. The homepage campaign media keeps the existing Image component, so the homepage bundle is not expected to lose that runtime. Compare the next route-aware analyzer artifact and Lighthouse reports before treating the experiment as a win.

## PR #20 image boundary experiment

The first client-side `getImageProps()` attempt left `next/dist/client/image-component.js` in the `/[slug]` graph, with almost no size change. The helper was imported from inside `use client` explorer modules, so it remained part of the client dependency graph.

The corrected implementation moves all `getImageProps()` calls into the Server Component wrappers `ServiceExplorer` and `GalleryExplorer`. The interactive client files receive only serializable image attributes (`src`, `srcSet`, `sizes`, dimensions, alt text and related native image attributes). `InteractiveSections.tsx` is now a server re-export barrel. The homepage campaign media remains unchanged.

The next bundle artifact is the acceptance test. Confirm whether `next/dist/client/image-component.js` is absent from the shared `/[slug]` client graph, then use the Lighthouse artifact to check responsive image requests, hero preload priority, CLS and route performance. Do not claim savings until both reports are reviewed.
