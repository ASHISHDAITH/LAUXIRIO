# Phase 36 — Cloudflare-only hosting

**Date:** 16 December 2026  
**Repository base:** `a9fab362e2a4e8c146b5408d2c78438a55b833ab`  
**Scope:** Hosting documentation and removal of unused Vercel starter artefacts.

## Confirmed deployment direction

The owner confirms the website is deployed on Cloudflare and the Vercel project has been deleted. The repository is configured for Cloudflare Workers via OpenNext:

- `wrangler.jsonc` declares the `velvet-salon-spa` Worker and enables the account's `workers.dev` route.
- `npm run preview` builds the OpenNext Worker and runs the local Cloudflare preview.
- `npm run deploy` builds and deploys through Wrangler.
- `npm run upload` builds and uploads without publishing.

## Repository cleanup

- Removed the unused `public/vercel.svg` starter asset (no in-repository references were found).
- Removed the obsolete `.vercel` ignore entry.
- Updated README deployment instructions and current Copilot repository guidance to make Cloudflare the sole hosting target.
- Updated `brain.md` with the current hosting decision and remaining account-level cleanup boundary.

## Not changed

- Cloudflare Worker name/configuration, runtime, custom domains, environment variables, secrets, Supabase, application source, package dependencies, quality workflows and production deployment.
- Historical reports and Vercel-origin third-party skill attributions.

## GitHub integration and repository metadata status (owner screenshots, 16 December 2026)

- The owner-provided repository Settings screenshot shows **Vercel absent** from the Installed GitHub Apps list for `LAUXIRIO`. No further Vercel app removal is required for this repository.
- The Vercel project is deleted, and the Vercel project is absent from the Vercel team's linked-project list for `LAUXIRIO`.
- The cleanup PR (#38) was merged. Its new commit carried only GitHub Actions checks, both successful. Older feature PR commits retain historical failed `Vercel` status records from the prior build-rate limit; those statuses remain attached to earlier commit SHAs and do not run on the current cleanup commit.
- The owner subsequently cleared the repository Website/Homepage field. Its API value is now empty. Keep it blank until the confirmed Cloudflare production URL is available; do not guess a `workers.dev` address.

## Validation

- Repository search found no application references to `public/vercel.svg`.
- The existing GitHub workflows are application verify, bundle analysis and SEO checks; none invokes Vercel deployment.
- GitHub Actions checks will run on this pull request. A live Cloudflare URL check and browser visual review are not performed by the GitHub source connector.
