# brain.md — project design & 3D decision record

Velvet Salon and Spa. This is the living record of the art-direction and 3D
decisions. It references, and does not replace, `docs/DESIGN_SYSTEM.md`,
`docs/HERO_MEDIA.md`, `PROJECT_MEMORY.md` and the reports in `production/`.

## Brand facts (do not invent beyond these)

- Public name: **Velvet Salon and Spa** (`src/config/business.ts`).
- Address: Shop No. 4, Krishna Changa Naik Marg, Seawoods West, Sector 44A,
  Seawoods, Navi Mumbai, Maharashtra 400706, India. The Maps link is an **address
  search**, not a verified place pin.
- No phone, email, opening hours, staff identities, prices or ratings are asserted.

## Design language

- Palette (**Phase 19 rebuild** in `src/app/globals.css`): dark editorial luxury —
  obsidian `#11110f`, espresso `#211b17`, limestone `#ded4c6`, porcelain `#f4efe7`,
  antique bronze `#9c8061`, muted olive `#626456`, ash stone `#8c857c`; hairline
  `rgba(33,27,23,.14)`. The previous black-and-gold scheme (espresso `#171717`, ivory
  `#f4f0e8`, champagne/gold `#b79a72`) is superseded but its names remain as aliases
  (`--ivory`, `--gold`, `--beige`, `--stone`, `--sage`) so existing rules re-skin
  without churn. Doc: `production/PHASE19_COLOR_SYSTEM.md`.
- A **role-based semantic token layer** sits alongside the raw palette block
  (surfaces, text, accent/interactive, borders, focus rings, shadows, radii,
  spacing `--space-1..10`, type scale `--text-*`). New work references roles, not
  raw hex, so a palette change propagates. Accent text is surface-split for AA:
  `--accent-ink #6b5228` / `--accent-display #866337` on light, inverted to
  `--accent-ink #c8a878` inside `.is-dark`. Doc: `docs/SALON_DESIGN_SYSTEM.md`.
- An **`is-dark` token-inversion layer** re-skins whole sections (services, lookbook,
  the `.standard` band, the dark enquiry band, and every `.inner-hero`) without
  duplicating rules:
  it swaps surfaces, text, line and accent tokens, plus a small set of hover/active
  adjustments that inversion alone cannot express.
- A **motion token layer** (`--dur-*`, `--ease-*`, `--stagger-step`,
  `--reveal-distance`, `--hover-*`) drives consistent timing/easing and is now
  actually referenced by header/nav/button/media/hero transitions. Doc:
  `docs/SALON_MOTION_SYSTEM.md`.
- Type: Cormorant Garamond (editorial serif) + DM Sans (UI sans). A base `.eyebrow`
  label tier (10px / .2em uppercase) now exists so every section has a consistent
  label above its heading (hero and inner-hero override it).
- One editorial image grade (`--campaign-grade`) binds mixed photography into a
  single campaign; hover relaxes the grade toward the source.
- Avoid: generic luxury templates, gold gradients, glassmorphism, floating
  elements, dashboard cards, stock-looking 3D figures, unrelated abstract 3D.

## Phase 34 — Artists and lookbook presentation (16 December 2026)

- Artists is presented as a directory of service disciplines until real staff names, biographies, qualifications and portrait permissions are confirmed. The three generic roles use distinct existing first-party artwork, not portraits.
- Published Supabase-managed artist images are used only when their media status is approved-owned or approved-licensed. Otherwise the directory falls back to first-party artwork.
- The Lookbook introduces the existing gallery as original visual studies and makes clear these are not client photographs or completed Velvet service results. Existing filters, accessible lightbox, keyboard behavior and touch navigation remain unchanged.
- No public media asset, rights status, business fact, dependency or backend integration was added or changed. See docs/PHASE34_ARTISTS_LOOKBOOK.md.

## 3D decision (the key one)

- The hero's secondary visual is a **procedurally generated WebGL sculpture** in
  `src/components/SalonHeroScene.tsx` — satin hair strands over a polished basin,
  built from owned geometry. No third-party model, no licence obligation.
- It is a **three concentric shell** mass (core / body / outer veil) of **34 strands
  each = 102 strands**, five shared `MeshPhysicalMaterial`s (sheen + clearcoat), a
  `LatheGeometry` basin with a torus rim, baked `ContactShadows frames={1}`, and a
  code-built `Environment` of `Lightformer` rects (no `.hdr` file).
- It **replaces** `public/models/salon-colour-session.glb`. That GLB is a `trimesh`
  low-poly export with 141 flat meshes, 15 unnamed materials, no textures, **no rig
  and no animation clips**. Evidence: `production/THREE_D_MODEL_DIAGNOSTIC.md`.
- **No character animation exists or is claimed.** No `AnimationMixer` is created.
  The only motion is scene movement: turntable rotation, gentle float and pointer
  camera parallax. Do not describe it as a haircut, a process or a real person.
- No glowing-sphere / abstract-object scene is rendered anywhere.

## Engineering invariants

- Homepage is a Server Component; WebGL is a client-only island
  (`dynamic(..., { ssr: false })`) — keep it that way.
- Keep: off-screen render suspension, reduced-motion handling, responsive DPR, lower
  mobile antialias, loader/error states, cleanup/disposal, poster fallback.
- Do not add dependencies or upgrade the stack without a confirmed defect.

## Media rights

- All 22 public placements are **original, project-owned artwork** (`public/media/original/*.svg`, generated by `scripts/generate-original-media.mjs`) — first-party, no third-party rights holder, no person/premises depicted. Doc: `production/PHASE22_MEDIA_CLEARANCE_FINAL.md`.
- The 14 previous Pexels references and 8 Unsplash placeholders are **REMOVED_FROM_PUBLIC_USAGE**, kept only as an audit archive in `ASSET_REGISTER.md` (nothing deleted). Provenance lives in `ASSET_REGISTER.md` and `src/config/media.ts`.
- Never describe the artwork as real photography, staff, premises or a client result. If real media later replaces it, record rights/consent evidence before changing any status.

## Inquiry model (Phase 25)

- The website has **no booking system**. The primary conversion path is a
  customer-initiated WhatsApp click-to-chat link (`https://wa.me/<number>?text=…`),
  built from a verified number resolved **server-side** from the client-owned
  Supabase `site_settings` record or the server-only `WHATSAPP_NUMBER`. No number
  is ever invented; with none configured the UI shows an honest "not configured"
  state. There is no WhatsApp Business API, webhook or messaging provider.
- Published website content is read from the **client-owned Supabase project**
  (public, read-only, RLS-gated on `published = true`) with a per-section fallback
  to the locally verified content in `src/config/`. The owner edits content in the
  Supabase Dashboard; there is no public admin portal in this application.
- `/booking` is retired and served as a permanent redirect to `/contact`. See
  `production/PHASE25_*.md`.

## Reporting index

`production/PREMIUM_DESIGN_UPGRADE.md` ·
`production/MOTION_IMPLEMENTATION_REPORT.md` ·
`production/THREE_D_ADVANCED_IMPLEMENTATION.md` ·
`production/SEO_AEO_GEO_READINESS.md` ·
`production/SKILL_INSTALLATION_MANIFEST.md` ·
`production/AGENT_ROSTER.md` ·
`production/research/TOP_50_SKILL_REPOSITORIES.md` ·
`production/FINAL_QUALITY_GATE.md` ·
`production/PREMIUM_DESIGN_REBUILD.md` · `production/THREE_D_MODEL_DIAGNOSTIC.md` ·
`production/THREE_D_IMPLEMENTATION_REPORT.md` ·
`production/VISUAL_REGRESSION_REPORT.md` ·
`production/FINAL_IMPLEMENTATION_STATUS.md`

### Phase 16 — launch closure reports

`production/PHASE16_MEDIA_RIGHTS_CLEARANCE.md` ·
`production/PHASE16_OWNER_MEDIA_APPROVAL_LIST.md` ·
`production/PHASE16_BOOKING_READINESS.md` ·
`production/PHASE16_DEPLOYMENT_READINESS.md` ·
`production/PHASE16_SECURITY_RELEASE_REVIEW.md` ·
`production/PHASE16_SEARCH_MONITORING_PLAN.md` ·
`production/PHASE16_FIELD_PERFORMANCE_READINESS.md` ·
`production/PHASE16_CUSTOMER_JOURNEY_AUDIT.md` ·
`production/PHASE16_VISUAL_REGRESSION.md` ·
`production/PHASE16_FINAL_AUTOMATED_TEST_SUITE.md` ·
`production/PHASE16_OWNER_HANDOFF.md` ·
`production/PHASE16_FINAL_REPORT.md` · `docs/BOOKING_SETUP.md` · `.env.example`

### Phase 17 — security remediation, reliability & observability reports

`production/PHASE17_DEPENDENCY_REMEDIATION.md` ·
`production/PHASE17_HTTP_SECURITY_HEADERS.md` ·
`production/PHASE17_WEBGL_TEST_STABILITY.md` ·
`production/PHASE17_FIELD_METRICS_IMPLEMENTATION.md` ·
`production/PHASE17_OBSERVABILITY_READINESS.md` ·
`production/PHASE17_API_RESILIENCE.md` ·
`production/PHASE17_FINAL_QUALITY_GATE.md`

### Phase 18 — automated quality engineering & runtime reliability reports

`production/PHASE18_RATE_LIMIT_ARCHITECTURE.md` ·
`production/PHASE18_ACCESSIBILITY_AUTOMATION.md` ·
`production/PHASE18_ERROR_RECOVERY.md` ·
`production/PHASE18_CSP_READINESS.md` ·
`production/PHASE18_WEBGL_AUTOMATION.md` ·
`production/PHASE18_TEST_COVERAGE.md` ·
`production/PHASE18_QUALITY_GATE.md` ·
`production/PHASE18_FINAL_REPORT.md` · `production/PHASE18_TEST_MANIFEST.json`

### Phase 19 — premium art direction, content completion & layout rebuild reports

`production/PHASE19_DESIGN_DIRECTION.md` ·
`production/PHASE19_COLOR_SYSTEM.md` ·
`production/PHASE19_LAYOUT_REDESIGN.md` ·
`production/PHASE19_CONTENT_COMPLETENESS.md` ·
`production/PHASE19_VISUAL_REGRESSION.md` ·
`production/PHASE19_FINAL_REPORT.md`

### Phase 20 — final launch readiness, owner approval & private staging reports

`production/PHASE20_QUALITY_GATE_RELIABILITY.md` ·
`production/PHASE20_MEDIA_RIGHTS_STATUS.md` ·
`production/PHASE20_MEDIA_OWNER_ACTIONS.md` ·
`production/PHASE20_BOOKING_ACTIVATION.md` ·
`production/PHASE20_BOOKING_ENVIRONMENT_MATRIX.md` ·
`production/PHASE20_SCREEN_READER_ACCEPTANCE.md` ·
`production/PHASE20_MANUAL_ACCESSIBILITY_SIGNOFF.md` ·
`production/PHASE20_FIELD_PERFORMANCE_SIGNOFF.md` ·
`production/PHASE20_PRIVATE_STAGING_PLAN.md` ·
`production/PHASE20_STAGING_ENVIRONMENT_MATRIX.md` ·
`production/PHASE20_FINAL_VISUAL_REGRESSION.md` ·
`production/PHASE20_OWNER_HANDOFF.md` ·
`production/PHASE20_FINAL_REPORT.md`

### Phase 21 — owner dependency closure & authorized private staging reports

`production/PHASE21_MEDIA_APPROVAL_CLOSURE.md` ·
`production/PHASE21_MEDIA_REPLACEMENT_PLAN.md` ·
`production/PHASE21_BOOKING_OWNER_SETUP.md` ·
`production/PHASE21_BOOKING_STAGING_VALIDATION.md` ·
`production/PHASE21_ACCESSIBILITY_OWNER_SIGNOFF.md` ·
`production/PHASE21_PRIVATE_STAGING_CONFIGURATION.md` ·
`production/PHASE21_STAGING_SECURITY_CHECKLIST.md` ·
`production/PHASE21_FIELD_METRICS_OWNER_SETUP.md` ·
`production/PHASE21_RELEASE_CANDIDATE_REPORT.md` ·
`production/PHASE21_OWNER_DECISIONS.md` ·
`production/PHASE21_FINAL_REPORT.md`

### Phase 22 — owner dependency closure & private staging readiness reports

`production/PHASE22_MEDIA_CLEARANCE_FINAL.md` ·
`production/PHASE22_MEDIA_REPLACEMENT_REPORT.md` ·
`production/PHASE22_MEDIA_OWNER_SIGNOFF.md` ·
`production/PHASE22_BACKUP_REPORT.md` ·
`production/PHASE22_BACKUP_HASH_MANIFEST.csv` ·
`production/PHASE22_RESTORE_VERIFICATION.md` ·
`production/PHASE22_BOOKING_FINAL_REPORT.md` ·
`production/PHASE22_BOOKING_SETUP.md` ·
`production/PHASE22_BOOKING_TEST_EVIDENCE.md` ·
`production/PHASE22_SECURITY_CLOSURE.md` ·
`production/PHASE22_CSP_VALIDATION.md` ·
`production/PHASE22_RATE_LIMITING_VALIDATION.md` ·
`production/PHASE22_ACCESSIBILITY_FINAL.md` ·
`production/PHASE22_SCREEN_READER_OWNER_SIGNOFF.md` ·
`production/PHASE22_FIELD_METRICS_FINAL.md` ·
`production/PHASE22_MONITORING_CONFIGURATION.md` ·
`production/PHASE22_PRIVATE_STAGING_PACKAGE.md` ·
`production/PHASE22_STAGING_SECURITY.md` ·
`production/PHASE22_ENVIRONMENT_MATRIX.md` ·
`production/PHASE22_OWNER_DECISION_REGISTER.md` ·
`production/PHASE22_OWNER_HANDOFF.md` ·
`production/PHASE22_QUALITY_GATE.md` ·
`production/PHASE22_TEST_MANIFEST.json` ·
`production/PHASE22_FINAL_REGRESSION.md` ·
`production/PHASE22_FINAL_REPORT.md`

### Phase 23 — controlled private staging & final operational acceptance reports

`production/PHASE23_BACKUP_ACCEPTANCE.md` ·
`production/PHASE23_RESTORE_VERIFICATION.md` ·
`production/PHASE23_MEDIA_PROVENANCE_FINAL.md` ·
`production/PHASE23_MEDIA_RELEASE_REGISTER.csv` ·
`production/PHASE23_BOOKING_RELEASE_ACCEPTANCE.md` ·
`production/PHASE23_BOOKING_OWNER_ACTIONS.md` ·
`production/PHASE23_DISTRIBUTED_RATE_LIMIT_ACCEPTANCE.md` ·
`production/PHASE23_SECURITY_ACCEPTANCE.md` ·
`production/PHASE23_SCREEN_READER_ACCEPTANCE.md` ·
`production/PHASE23_ACCESSIBILITY_FINAL_SIGNOFF.md` ·
`production/PHASE23_FIELD_METRICS_ACCEPTANCE.md` ·
`production/PHASE23_HOSTING_DECISION.md` ·
`production/PHASE23_PRIVATE_STAGING_READINESS.md` ·
`production/PHASE23_RELEASE_CANDIDATE_REHEARSAL.md` ·
`production/PHASE23_OWNER_ACTION_REGISTER.md` ·
`production/PHASE23_QUALITY_GATE.md` ·
`production/PHASE23_TEST_MANIFEST.json` ·
`production/PHASE23_FINAL_REPORT.md`

### Phase 24 — private staging activation & production infrastructure reports

`production/PHASE24_BACKUP_REPORT.md` ·
`production/PHASE24_RESTORE_ACCEPTANCE.md` ·
`production/PHASE24_HOSTING_FINAL_COMPARISON.md` ·
`production/PHASE24_DOMAIN_CONFIGURATION.md` ·
`production/PHASE24_POSTGRES_PRODUCTION_SETUP.md` ·
`production/PHASE24_DATABASE_MIGRATION_ACCEPTANCE.md` ·
`production/PHASE24_REDIS_PRODUCTION_ACCEPTANCE.md` ·
`production/PHASE24_BOOKING_PRODUCTION_READINESS.md` ·
`production/PHASE24_BOOKING_ENVIRONMENT_VERIFICATION.md` ·
`production/PHASE24_SECURITY_FINALIZATION.md` ·
`production/PHASE24_CSP_ENFORCEMENT_DECISION.md` ·
`production/PHASE24_HSTS_DOMAIN_VERIFICATION.md` ·
`production/PHASE24_SCREEN_READER_SIGNOFF.md` ·
`production/PHASE24_ACCESSIBILITY_RELEASE_STATUS.md` ·
`production/PHASE24_FIELD_METRICS_ACTIVATION.md` ·
`production/PHASE24_PRIVATE_STAGING_REHEARSAL.md` ·
`production/PHASE24_OWNER_ACTION_REGISTER.md` ·
`production/PHASE24_QUALITY_GATE.md` ·
`production/PHASE24_TEST_MANIFEST.json` ·
`production/PHASE24_FINAL_REPORT.md`

### Phase 25 — premium website, WhatsApp inquiries & client-owned Supabase

`production/PHASE25_NEW_CLIENT_SCOPE.md` ·
`production/PHASE25_PREMIUM_DESIGN_AUDIT.md` ·
`production/PHASE25_COLOR_AND_TYPOGRAPHY.md` ·
`production/PHASE25_LAYOUT_AND_CONTENT_COMPLETION.md` ·
`production/PHASE25_SUPABASE_ARCHITECTURE.md` ·
`production/PHASE25_SUPABASE_SECURITY_AND_RLS.md` ·
`production/PHASE25_WHATSAPP_INQUIRY_IMPLEMENTATION.md` ·
`production/PHASE25_BOOKING_COMPLEXITY_RETIREMENT.md` ·
`production/PHASE25_SEO_ACCESSIBILITY_AND_PERFORMANCE.md` ·
`production/PHASE25_VISUAL_REGRESSION.md` ·
`production/PHASE25_TEST_MANIFEST.json` · `production/PHASE25_FINAL_REPORT.md`

### Phase 26 — premium website implementation, Supabase integration & WhatsApp enquiry

`production/PHASE26_CURRENT_STATE_AUDIT.md` ·
`production/PHASE26_PREMIUM_DESIGN_DIRECTION.md` ·
`production/PHASE26_COMPONENT_AND_LAYOUT_IMPLEMENTATION.md` ·
`production/PHASE26_SUPABASE_CONTENT_INTEGRATION.md` ·
`production/PHASE26_SUPABASE_SECURITY_AND_RLS.md` ·
`production/PHASE26_WHATSAPP_ENQUIRY_IMPLEMENTATION.md` ·
`production/PHASE26_CUSTOMER_JOURNEY_REVIEW.md` ·
`production/PHASE26_RESPONSIVE_AND_ACCESSIBILITY_REPORT.md` ·
`production/PHASE26_PERFORMANCE_AND_SEO_REPORT.md` ·
`production/PHASE26_TEST_MANIFEST.json` · `production/PHASE26_FINAL_REPORT.md`

### Phase 27 — Monday client delivery sprint (client-review handover)

`production/PHASE27_FINAL_HANDOVER.md` ·
`production/PHASE27_OWNER_INPUT_CHECKLIST.md`

### Phase 28 — production activation & final launch verification (client handover)

`production/PHASE28_FINAL_LAUNCH_REPORT.md` ·
`production/PHASE28_CLIENT_HANDOVER.md`

## Phase 16 — launch closure (verified)

- **Final release decision: CONDITIONAL GO.** No critical code defect; remaining
  launch actions are owner dependencies; public exposure is controlled; booking is
  not represented as operational.
- **Verified this phase:** `npm run lint` exit 0 (0/0); `npx tsc --noEmit` exit 0;
  `npm run build` exit 0 (**24/24** static pages); runtime smoke `/`,`/services`,
  `/artists`,`/booking`,`/robots.txt`,`/sitemap.xml` → 200, `/nonexistent-page` →
  404, `/og-image.png` → 200 `image/png`, `/api/appointments` → 503;
  SEO audit **0 errors/warnings/recommendations**; search cluster 31/31 exit 0;
  media audit exit 1 (correct — not cleared); `npm audit` 1 critical (transitive
  `cross-spawn`).
- **Booking API contract re-verified live:** valid POST → 503; invalid email → 400;
  bad idempotency key → 400; oversized → 413; `text/plain` → 415; admin no-token →
  401. **Booking gate remains BLOCKED.**
- **Media:** 22 entries, **0 approved**, 14 PENDING_OWNER_APPROVAL, 8 PLACEHOLDER.
- **Security:** application emits **no security headers** and exposes
  `X-Powered-By: Next.js` — recorded as an open hardening item.
- **Search:** `robots.txt` is one wildcard rule; Googlebot, OAI-SearchBot and GPTBot
  are all permitted via that single rule (none individually configured). No crawler
  policy changed.
- **Field performance:** no RUM/`web-vitals` installed → field LCP/INP/CLS are
  **NOT MEASURED**; lab/local evidence only.
- **Env rule:** `NEXT_PUBLIC_SITE_URL` must be set **before** `next build`
  (build-time inlined) or canonicals/OG/sitemap are origin-less.
- Constraint honoured throughout: **no stage, commit, push, merge, rebase or deploy.**

## Phase 17 — security remediation, reliability & observability (verified)

- **Security release decision: CONDITIONAL. Overall release status: CONDITIONAL GO.**
  No critical defect remains; the outstanding items are owner dependencies (media
  rights, genuine booking success path) plus one documented CSP violation.
- **Dependency remediation (RESOLVED):** `cross-spawn` 7.0.6 → **7.1.2** via
  `npm update cross-spawn` (both parents — `@react-three/drei` → `cross-env@7.0.3`
  and `eslint@9.39.5` — accept `^7.x`); `minimatch` 11.0.9 → 11.0.12 via
  `npm audit fix`. **`npm audit` now reports 0 vulnerabilities.** `package.json`
  unchanged; no override was needed. The finding was closed on evidence (source
  version + `npm ls`), not merely on changed audit output.
- **HTTP security headers (PASS):** `poweredByHeader: false` removes
  `X-Powered-By`. `next.config.ts` now emits, for `/:path*`:
  `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
  `X-Frame-Options: DENY`, `Permissions-Policy` (camera/mic/geolocation off),
  `Strict-Transport-Security: max-age=63072000` (**no `includeSubDomains`, no
  `preload`** — domain coverage unverified) and a **CSP in Report-Only** mode
  (not enforced, because one understood violation exists). `scripts/verify-headers.mjs`
  passes **8/8** routes.
- **CSP violation (open, documented):** `'unsafe-eval'` is blocked in Report-Only by
  `zod`'s feature probe (`Function(""),!0` inside a try/catch). Decision: do **not**
  add `'unsafe-eval'` (a broad unsafe directive would merely silence a benign probe);
  the policy stays Report-Only until the violation is resolved or accepted by the owner.
- **WebGL verification reliability (RESOLVED):** the hero exposes a testable scene
  state (`booting | ready | fallback | webgl-failed | timeout`) surfaced as
  `data-scene-status`; `ready` requires a genuine `useFrame` frame (double-rAF), so a
  bare canvas is never treated as proof of render. The visual harness
  (`scripts/verify-visual.mjs`) waits for that signal with a 10s grace window inside a
  30s deadline and classifies **from the state captured at screenshot time**, so a
  capture-timing race can no longer be mislabelled a rendering failure. All hero
  viewports (1440/1024/768/390/320) are deterministic **READY**; screenshots inspected.
- **Field Core Web Vitals (BLOCKED):** the opt-in adapter
  (`src/components/WebVitals.tsx`) uses Next's built-in `useReportWebVitals` (one
  registration per page lifecycle, no new dependency) and transmits only when
  `NEXT_PUBLIC_WEB_VITALS_ENDPOINT` is set at build time — no endpoint exists and no
  endpoint was invented, so **no field data is collected**. No PII, no cookies.
- **Production error observability:** 15 `console.*` sites reviewed — none log
  secrets or PII; error surfaces are the admin list/booking API 503s. Gaps recorded as
  owner-gated: no `global-error.tsx`, no client error capture, no external monitoring,
  logs are unstructured. No paid monitoring was added.
- **API resilience:** `/api/appointments` contract re-verified (415/400/413/401/503);
  a dependency-free fixed-window rate limiter (`src/lib/rate-limit.ts`) added to `POST`
  (10 req/min/client → **429** + `Retry-After`), verified live. Authorization was
  **not** weakened; no fake success path was created. **Booking gate remains BLOCKED.**
- **Verified this phase:** `npm audit` 0 vulnerabilities; `npm run lint` exit 0;
  `npx tsc --noEmit` exit 0; `npm run build` exit 0; SEO `0 errors/0 warnings` (with
  `NEXT_PUBLIC_SITE_URL` set); headers 8/8; route smoke and API contract as above.
- Constraint honoured throughout: **no stage, commit, push, merge, rebase or deploy**;
  no secrets exposed; no blocked test described as passed.

## Phase 18 — automated quality engineering & runtime reliability (verified)

- **Decisions: CODE QUALITY PASS · SECURITY CONDITIONAL · OVERALL RELEASE CONDITIONAL GO.**
  No critical defect remains; outstanding items are owner dependencies (media rights,
  booking configuration/success path, manual a11y review, hosting topology, field
  metrics) plus the Report-Only CSP.
- **Test framework established:** Vitest 5.1.2 + React Testing Library 16.3.3 + jsdom 31
  for unit/integration (`tests/unit`, `tests/integration`, `vitest.config.mts`), and
  Playwright 1.66 + `@axe-core/playwright` 4.14 for browser. **113 tests total** (unit 48
  + integration 21 + browser smoke 17 + a11y 17 + WebGL 10); unit+integration **69/69**
  and browser **44/44** pass. All DB/providers mocked; no fabricated booking records;
  no external network in tests.
- **Scripts added:** `test`, `test:watch`, `test:coverage`, `typecheck`, and the
  single authoritative gate `quality` (`scripts/quality-gate.mjs`). The gate runs
  lint → tsc → vitest → `next build` → (fresh server) headers → SEO(strict) → Playwright,
  writes `production/PHASE18_TEST_MANIFEST.json`, and exits non-zero on any failure
  (no `|| true`). Latest run: **passed=7 failed=0 skipped=0**, manifest `status: PASS`.
- **Accessibility (WCAG 2.2 AA, automated):** baseline **3 passed / 14 failed** →
  **17 passed / 0 failed** after genuine fixes — contrast tokens `--accent-ink #6b5228`
  and `--accent-display #866337` (light surfaces only) and `aria-label`s that contain
  their visible text (`label-content-name-mismatch`, WCAG 2.5.3). No axe rule disabled,
  no assertion relaxed. Manual screen-reader/focus-order review remains **owner/QA**.
- **Rate limiter (CONDITIONAL):** `src/lib/rate-limit.ts` is a fixed-window, in-process
  `Map` keyed from `x-forwarded-for` — a best-effort brake, **not** global protection.
  Serverless/multi-instance ⇒ ~`10 × N` req/min and resets on cold start. Hosting
  topology is **not declared** in the repo, so front `/api/*` with an edge/CDN/WAF rate
  limit; keep the in-process limiter as defence-in-depth. No paid provider added.
- **CSP (REPORT_ONLY):** measured **exactly two** `'unsafe-eval'` violations — `/`
  (three.js/R3F) and `/booking` (zod probe); no other directive violated. A nonce would
  force **dynamic rendering** (breaking the 24/24 static build + CDN caching) and still
  needs `'unsafe-eval'`. `'unsafe-eval'` was **not** added; enforcement **not** enabled.
- **Error boundaries:** App Router surface complete (`error.tsx`, `global-error.tsx`,
  `not-found.tsx`, WebGL state machine, deferred-scene fallback). No stack traces, no
  auto-retry, poster fallback preserved, only `digest` logged. Fixed a real defect:
  `global-error.tsx` `<a href="/">` → `next/link`. **No external error adapter** — no
  provider configured and `connect-src 'self'` would block it, so transmission stays off.
- **WebGL automation:** `tests/e2e/webgl.spec.ts` **10/10**. Readiness is only trusted
  after a composited `useFrame` frame (`data-scene-status`), never from a bare canvas;
  software-rendering noise allow-listed; infra limits distinguished from defects.
- **Security headers:** `scripts/verify-headers.mjs` extended with an HSTS
  `includeSubDomains`/`preload` guard and now checks **12/12** routes on the fresh
  production build (incl. a 404, the 503 API, and a hashed `/_next/static` asset). All
  present; `X-Powered-By` absent; CSP report-only on every route. **12/12 PASS.**
- **Verified this phase:** `npm audit` **0 vulnerabilities**; `npm run lint` exit 0;
  `npm run typecheck` exit 0; `npm run test` 69/69; `npm run build` exit 0 (**24/24**
  static); SEO strict 0 errors/0 warnings; headers 12/12; Playwright 44/44; homepage JS
  transfer 475.4 KiB (budget 720 KiB). Responsive widths 1440/1024/768/390/320 clean.
- **Booking gate remains BLOCKED**; **field Core Web Vitals remain BLOCKED** (no RUM
  endpoint configured — lab evidence only). Constraint honoured: **no stage, commit,
  push, merge, rebase or deploy**; no secrets exposed; no unavailable test reported as
  passed.

## Phase 19 — premium art direction, content completion & layout rebuild (verified)

- **Decision: CODE QUALITY PASS · ART DIRECTION PASS · CONTENT HONESTY PASS · OVERALL
  RELEASE CONDITIONAL GO.** This was an **implementation** phase, not an audit. No
  invented prices/hours/staff/locations/reviews; no pending or unlicensed image was
  promoted to approved; booking remains **BLOCKED**.
- **Palette replaced (dark editorial luxury).** Obsidian `#11110f`, espresso `#211b17`,
  limestone `#ded4c6`, porcelain `#f4efe7`, antique bronze `#9c8061`, muted olive
  `#626456`, ash stone `#8c857c`. Legacy names kept as aliases; zero legacy hexes remain
  in `src`. Notification surfaces outside the stylesheet kept in sync
  (`global-error.tsx`, `og-image.png/route.tsx`, `BeautyScene.tsx`).
- **`is-dark` inversion layer** re-skins services, lookbook, the `.standard` band,
  booking and every `.inner-hero` from one class. Fixed a real inversion defect: inside
  `.is-dark` the light booking form's hairlines inherited the dark `--line`; the token is
  re-declared locally on `.is-dark .booking-form`.
- **Layout rebuilt.** The homepage is an alternating dark/light sequence; the `.story`
  grid lost an **empty grid column**, and excessive uniform vertical padding/min-heights
  were reduced across `.section`, `.craft-media`, `.standard`, `.package-grid`, footer.
  A missing base `.eyebrow` label tier was added.
- **3D integration.** `SalonHeroScene.tsx` strand/basin/dust/light/ground materials and
  `BeautyScene.tsx` materials now draw from the house palette instead of the old
  yellow-gold set; the sculpture reads as part of the page's material world.
- **Motion.** The motion token layer, previously **unused**, is now referenced by the
  header, nav, buttons, service rows, gallery/expert/craft media, round links and the
  hero entrance; `prefers-reduced-motion` collapses every duration to `0.01ms` globally.
- **Content.** Route-by-route completeness audit (no blank headings, no missing image
  sources, no fabricated reviews/awards). Empty-state and honesty copy preserved.
- **Verified this phase:** `npm run typecheck` exit 0; `npm run lint` exit 0;
  `npm run test` **69/69**; `npm run build` exit 0 (**24/24** static); Playwright e2e
  **44/44** (one run reported a single `net::ERR_NETWORK_IO_SUSPENDED` infra failure after
  a 41-minute run; the isolated test re-ran green in 1.3 m); homepage JS transfer
  **475.4 KiB** (budget 720 KiB); responsive 1440/1024/768/390/320 clean; axe WCAG 2.2 AA
  17/17.
- Constraint honoured throughout: **no stage, commit, push, merge, rebase or deploy**.

## Phase 20 — final launch readiness, owner approval & private staging (verified)

- **Final release decision: NOT READY — OWNER DEPENDENCIES OPEN.** All *code* checks
  pass, but mandatory owner dependencies remain open, so no higher status is issued.
  The evidence supports **READY FOR AUTHORIZED PRIVATE STAGING** once the owner
  authorizes staging and supplies the staging environment; commercial release stays
  blocked until media, booking, manual a11y and production config are cleared.
- **Quality-gate reliability (PASS).** `scripts/quality-gate.mjs` now separates
  application failures from browser/infrastructure failures and blocked/successful
  suites (PASS/FAIL/INFRA/BLOCKED/SKIP), streams full non-suppressed output, and
  applies the exit-code contract `failed>0?1 : infra>0?2 : 0`. The enclosing TRAE
  sandbox shell may still return non-zero when it blocks headless-Chrome font reads —
  an environment restriction outside the repo; the gate's **own** exit code is
  authoritative (0). A real SEO `#main` fragment regression was found and fixed
  during the first Stage H run before a clean re-run.
- **Gate result (PASS):** lint 0/0 · typecheck 0 · vitest **74/74** · `next build`
  **24/24** static · headers **12/12** · SEO strict 0 errors/0 warnings · Playwright
  **44/44**; summary `passed=7 failed=0 infra=0 blocked=0 skipped=0`,
  **`QUALITY GATE EXIT CODE: 0`**; manifest `exitCode: 0`.
- **Dependency audit (PASS):** `npm audit` → **0 vulnerabilities** (627 deps).
- **Media rights (BLOCKED):** 0/22 approved, 14 PENDING_OWNER_APPROVAL, 8 PLACEHOLDER;
  no model/property release for any asset; visible non-endorsement disclosures
  preserved; `npm run audit:media` still exits 1. Nothing promoted to APPROVED.
- **Booking (BLOCKED):** all booking env unset → honest **503** (`/api/admin` → 401);
  endpoint contract 400/409/413/415/429/202/503 verified; 12 isolated mocked-database
  tests pass; rate limiter is **process-local** — **not** global protection.
- **Accessibility:** automated WCAG 2.2 AA **PASS** (axe 17/17); **manual
  screen-reader testing NOT performed** and not claimed. Phase 20 genuine fixes: skip
  link (`#main` on every `<main>`), the previously-undefined `.sr-only` utility,
  `role="alert"`/`role="status"` live regions, dialog focus management. Residual
  non-blocking gap: per-field error ↔ control association (`aria-describedby`).
- **Field Core Web Vitals (BLOCKED by design):** no `NEXT_PUBLIC_WEB_VITALS_ENDPOINT`,
  so no field data exists; lab homepage JS transfer **475.4 KiB** (budget 720 KiB).
- **Visual regression (PASS, geometry):** nine widths 320/360/390/430/768/1024/1280/
  1440/1920 — 0 overflow, 0 broken images, scene READY, 1 `<h1>`; secondary routes and
  reduced motion clean; Phase 19 art direction preserved (only a11y deltas:
  `.sr-only`, `.skip-link`). Human aesthetic sign-off outstanding.
- **Security:** application **PASS** (headers 12/12, admin auth intact, no PII/secrets);
  CSP **Report-Only** (two `unsafe-eval` callers) and the process-local rate limiter are
  **CONDITIONAL** and documented.
- **Private staging:** plan complete, **not deployed**; owner/ops actions open
  (domain, TLS, env vars, DB isolation, admin token, preview protection, monitoring,
  backups, `noindex`, canonical).
- Constraint honoured throughout: **no stage, commit, push, merge, rebase or deploy**;
  initial and final Git state identical (`main` @ `763b6de`, 72 uncommitted entries);
  no secrets exposed; no blocked/unavailable test reported as passed.

## Phase 21 — owner dependency closure & authorized private staging (verified)

- **Final release decision: NOT READY — OWNER DEPENDENCIES OPEN.** All engineering
  checks pass, but owner dependencies are open and **AUTHORIZE PRIVATE STAGING** was
  never issued. Private staging may not be marked ready while unresolved media is
  still presented without explicit private-preview permission; a successful build,
  credentials, a preview config or a prior phase is **not** authorization.
- **Gate result (PASS):** `npm run quality` → lint 0/0 · typecheck 0 · vitest
  **74/74** · `next build` **24/24** static · headers **12/12** · SEO strict 0/0 ·
  Playwright **44/44** (7.6 m); `passed=7 failed=0 infra=0 blocked=0 skipped=0`;
  **`QUALITY GATE EXIT CODE: 0`**; manifest `exitCode: 0`; homepage JS transfer
  **475.4 KiB** (budget 720 KiB). `npm audit` → **0 vulnerabilities**.
- **Sandbox font-access issue confirmed not misleading:** `infra=0`, no sandbox
  font/`EACCES` signatures, gate and shell both exit 0; a genuine block surfaces as
  `exit 2`, never a masked pass.
- **Media (BLOCKED):** reconciled 22 placements against evidence — 0 approved; 14
  `licensed-review-pending` (source/creator/Pexels licence recorded but **no
  model/property release**), 8 `unverified-placeholder` (no source/licence). Nothing
  deleted; disclosures kept. Approval matrix + replacement plan written.
- **Booking (BLOCKED):** new `npm run verify:booking`
  (`scripts/verify-booking-config.mjs`) prints **names/reasons only, never values**
  → exit 1, 6 required variables missing. Honest `503`/`401` preserved. Staging
  validation procedure written (V1–V14 **not performed** — no authorised env).
- **Accessibility:** automated WCAG 2.2 AA **PASS**; **manual screen-reader
  acceptance NOT RUN** and not claimed; owner checklist + sign-off block prepared.
  Residual gap: per-field error ↔ control association (`aria-describedby`).
- **Field metrics (BLOCKED by design):** adapter verified inert/opt-in; endpoint
  unset → nothing transmitted; contract + server-side dimension derivation
  (page/device/browser) + post-staging plan documented; no invented data.
- **Staging:** repo declares **no** hosting provider (no vercel/netlify/Docker/Render
  files; the only workflow is a non-deploying SEO check); provider-agnostic config
  plan + security checklist (24 READY / 3 CONDITIONAL / 16 ACTION REQUIRED) written;
  **not deployed**.
- Constraint honoured throughout: **no stage, commit, push, merge, rebase or deploy**;
  branch `main` @ `763b6de` identical at start and end; 0 staged, 27 modified, 936
  untracked files; `git diff --check` clean; **no secret printed or requested**; no
  blocked/unavailable test reported as passed.

## Master execution — complete remaining issues & final release readiness (verified)

- **Final statuses: ENGINEERING RELEASE GO · SECURITY RELEASE CONDITIONAL ·
  COMMERCIAL RELEASE NOT AUTHORIZED (owner dependencies open).** One continuous
  session took ownership of every remaining item across brief §0–§16.
- **Two real defects found and fixed.** (1) Both new route handlers exported
  `export const dynamic = "force-dynamic"`, which `cacheComponents: true` **rejects
  at build time** (`Route segment config "dynamic" is not compatible with
  nextConfig.cacheComponents`), failing `next build` and cascading to nine NOT-RUN
  gate categories. The config was removed; `/api/health` (which reads live DB state
  through a `pg` driver query) now calls `await connection()` from `next/server` to
  force request-time rendering, and `/api/vitals` is dynamic by construction. Build
  exit 0 with both routes marked `ƒ`. (2) Quality-gate category 14 invoked
  Playwright with `-g "Route availability|Application shell"`; on Windows the `|`
  reached `cmd.exe` as a pipe, so the test never ran and was misclassified as an
  infrastructure failure. The runner now issues one Playwright invocation per
  describe title (keeps regex metacharacters out of the shell) and also runs the
  previously-unrun "Performance regression protection" block.
- **Gate result (PASS):** `npm run quality` → **16/16 categories PASS, exit 0**;
  `npm audit` 0 vulnerabilities; booking matrix **V1–V17 17/17** against isolated
  Postgres (evidence `production/.master-booking-e2e.json`); shared-Redis rate-limit
  suite **5/5**; `next build` exit 0.
- **Final responsive regression (PASS):** new
  `tests/e2e/responsive-routes.spec.ts` — all **10 real public routes × 9 acceptance
  widths (320/360/390/430/768/1024/1280/1440/1920) = 90 tests, 90 passed**, asserting
  HTTP 200, no horizontal overflow (≤1px), no broken images, no significant console
  errors, no page exceptions and no hydration errors. Lab evidence only — **no field
  metrics claimed**.
- **Reports authored:** `production/MASTER_*` — execution summary, quality gate,
  final regression, booking implementation/configuration/test-results, rate limiting,
  owner actions and the final release decision (plus the corrected
  `MASTER_RUNTIME_RELIABILITY_REPORT.md` §4).
- Constraint honoured throughout: **no stage, commit, push, merge, rebase or deploy**;
  branch `main` @ `763b6de` unchanged; 0 staged, 31 modified, 992 untracked;
  `git diff --check` clean; no secret printed or logged; no blocked/unavailable check
  reported as passed.

## Phase 22 — owner dependency closure & private staging readiness (verified)

- **Statuses: ENGINEERING PASS · SECURITY CONDITIONAL · COMMERCIAL RELEASE NOT
  READY.** Every technically actionable blocker was resolved; the remaining items
  are genuine owner dependencies (backup device, real booking config, CSP/CSP-nonce
  decision, manual screen-reader acceptance, field-metrics approval, hosting/domain,
  staging authorization).
- **Media defect found and fixed.** The prior media migration replaced the imagery
  with first-party SVG but left ~34 stale UI strings claiming *"Pexels stock"* /
  *"illustrative stock"* / *"Concept image"* / *"not Velvet Salon and Spa work"* —
  now a false, unsupported attribution. Corrected to accurate *"Original studio
  artwork"* wording across `src/app/page.tsx`, `src/components/InteractiveSections.tsx`,
  `src/config/seo.ts`, `src/app/[slug]/page.tsx`, `src/app/journal/[slug]/page.tsx`
  and a `globals.css` comment (verified no test asserted the old strings). Also
  corrected a stale `force-dynamic` claim in `MASTER_WEB_VITALS_REPORT.md` §2.
- **Gate result (PASS):** `npm run quality` → **16/16 categories PASS, exit 0**;
  `total=16 pass=16 fail=0 blocked=0 notRun=0 infra=0`; `overall: PASS`; manifest
  `exitCode: 0`. The background shell wrapper reported exit 1 only because the
  sandbox redirected a post-run cleanup write to `AppData\Local` (`hit restricted`)
  **after** the gate wrote its manifest and printed `QUALITY GATE EXIT CODE: 0` — a
  wrapper artifact, not the gate result.
- **Booking (PASS local / BLOCKED production):** V1–V17 **17/17** against isolated
  Postgres; rate-limit suite **5/5** against real Redis; `npm audit` **0
  vulnerabilities**. All 12 required checks pass; production config BLOCKED (owner).
- **Responsive regression (PASS):** 9 widths (320/360/390/430/768/1024/1280/1440/1920)
  — no overflow, no broken images; accessibility **17/17**; WebGL **10/10**; smoke
  **12/12**. Homepage JS transfer 475.0 KiB (budget 720 KiB).
- **Security:** headers PASS; HSTS bare (no `includeSubDomains`/`preload`); CSP
  **Report-Only** (two third-party `'unsafe-eval'` callers; nonce would force dynamic
  rendering) — `'unsafe-eval'` **not** added; shared rate-limit store required by
  default in production.
- **Backup (BLOCKED):** one physical disk (NVMe 476.9 GB, `C:` 270.4 GB free) — no
  independent destination exists, so the §3 requirement is honestly BLOCKED. A
  same-disk SHA-256 integrity manifest (1144 files, 1276.8 MB, secrets excluded) was
  produced instead; restore test NOT RUN (BLOCKED).
- **Field metrics (NOT MEASURED):** first-party pipeline implemented, disabled by
  default, no PII; real-user CWV remain unmeasured until real data exists.
- **Staging:** provider-neutral package prepared and **loopback-only**; **not
  deployed**, deployment not authorized.
- Constraint honoured throughout: **no stage, commit, push, merge, rebase or deploy**;
  branch `main` @ `763b6de` unchanged; large uncommitted working tree preserved;
  `git diff --check` clean; no secret printed or logged; no blocked/unavailable check
  reported as passed.

## Phase 23 — controlled private staging & final operational acceptance (verified)

- **Final release decision: NOT READY — OWNER ACTIONS OPEN.** Engineering PASS,
  quality gate 16/16 PASS (exit 0), local rehearsal PASS — but owner/infra/human
  dependencies remain open, so no higher status is issued. See
  `production/PHASE23_FINAL_REPORT.md`.
- **Gate result (PASS):** `npm run quality` → **16/16 categories PASS, exit 0**;
  `total=16 pass=16 fail=0 blocked=0 notRun=0 infra=0`; manifest `exitCode: 0`.
  Suites: unit **49**, integration **26 (+5 skipped, run in cat 16)**, axe **17**,
  responsive **9**, smoke **12**, WebGL **10**, booking **V1–V17 17/17**, shared
  Redis **5**; `npm audit` 0; homepage JS **469.2 KiB** (budget 720 KiB). The
  wrapper returned non-zero only because the sandbox redirected a **post-run**
  cleanup write to `AppData\Local` — the gate's own exit code (0) is authoritative.
- **Independent backup (BLOCKED):** single physical disk — no independent
  destination; a same-disk copy is **not** an independent backup. Restore test
  **NOT RUN (BLOCKED)**. (`production/PHASE23_BACKUP_ACCEPTANCE.md`,
  `PHASE23_RESTORE_VERIFICATION.md`.)
- **Media (PASS):** all **22** placements original, first-party, project-owned SVGs
  generated in-repo; SVG anatomy verified self-contained; no external links and no
  `remotePatterns`. Register + provenance written; nothing promoted without
  evidence. (`PHASE23_MEDIA_PROVENANCE_FINAL.md`, `PHASE23_MEDIA_RELEASE_REGISTER.csv`.)
- **Booking:** local **PASS** (V1–V17 / isolated Postgres); production **BLOCKED**
  (6 required variables missing). Presence check prints names/reasons only, never
  values. (`PHASE23_BOOKING_RELEASE_ACCEPTANCE.md`, `PHASE23_BOOKING_OWNER_ACTIONS.md`.)
- **Rate limiting (PASS):** provider-neutral memory + shared-Redis adapters; atomic
  `INCR`/`PEXPIRE`/`PTTL` Lua; 5/5 real-Redis tests; production shared store
  **BLOCKED** (owner). Never call the memory adapter global protection.
  (`PHASE23_DISTRIBUTED_RATE_LIMIT_ACCEPTANCE.md`.)
- **Security (PASS):** headers 12/12; **CSP Report-Only** (two third-party
  `'unsafe-eval'` callers — three.js `/`, zod `/booking`; nonce would force dynamic
  rendering; `'unsafe-eval'` **not** added); **HSTS bare** (no
  `includeSubDomains`/`preload`). (`PHASE23_SECURITY_ACCEPTANCE.md`.)
- **Accessibility:** automation **PASS** (axe 17/17); manual screen-reader
  acceptance **NOT RUN** — not claimed. (`PHASE23_ACCESSIBILITY_FINAL_SIGNOFF.md`,
  `PHASE23_SCREEN_READER_ACCEPTANCE.md`.)
- **Field metrics (NOT MEASURED):** pipeline opt-in/off, no PII; real-user CWV
  unmeasured. (`PHASE23_FIELD_METRICS_ACCEPTANCE.md`.)
- **Hosting (comparison only):** none selected/purchased; low-cost recommendation
  is a single small VPS running `docker-compose.staging.yml` behind TLS +
  basic-auth/VPN (≈$5–7/mo). Private staging package is loopback-only and
  **not deployed**; deployment not authorized. (`PHASE23_HOSTING_DECISION.md`,
  `PHASE23_PRIVATE_STAGING_READINESS.md`.)
- **Local rehearsal (PASS):** fresh build + isolated Postgres/Redis + synthetic
  data; all public routes + admin; **9/9 widths** (320→1920); no blank sections,
  broken media, false confirmations or significant browser errors.
  (`PHASE23_RELEASE_CANDIDATE_REHEARSAL.md`.)
- **Owner actions:** consolidated into five classes (engineering complete / owner
  action required / blocked by unavailable infrastructure / manual verification
  required / deployment authorization required). (`PHASE23_OWNER_ACTION_REGISTER.md`.)
- Constraint honoured throughout: **no stage, commit, push, merge, rebase or
  deploy**; branch `main` @ `763b6de` unchanged; 0 staged, 33 modified, 60 untracked;
  `git diff --check` clean; no secret printed or requested; no blocked/unavailable
  check reported as passed.

## Phase 24 — private staging activation & production infrastructure (verified)

- **Final release decision: NOT READY — INFRASTRUCTURE OR OWNER APPROVAL OPEN.**
  Engineering PASS (gate 16/16, exit 0; local rehearsal PASS), but no production
  infrastructure is provisioned or authorized and one HIGH engineering defect is
  open, so no higher status is issued. See `production/PHASE24_FINAL_REPORT.md`.
- **Gate result (PASS):** `npm run quality` → **16/16 categories PASS**, `QUALITY
  GATE EXIT CODE: 0`, `total=16 pass=16 fail=0 blocked=0 notRun=0 infra=0`;
  manifest mirrored at `production/PHASE24_TEST_MANIFEST.json`. Suites: unit **49**,
  integration **26 (+5 skipped, run in cat 16)**, axe **17**, responsive **9**,
  smoke **12** (homepage JS **469.2 KiB** / 720 KiB budget), WebGL **10**, booking
  **V1–V17 17/17**, shared Redis **5**; `npm audit` 0. The wrapper returned 1 only
  after a **post-run** restricted font read — the gate's own exit code is
  authoritative.
- **HIGH defect found (documented, not fixed):** `createRedisClient()` in
  `src/lib/redis-client.ts` never calls `connect()`, so `AUTH`/`SELECT` are never
  sent and `rediss://` yields a plain (non-TLS) socket. Under default fail-open an
  authenticated Redis would **silently disable** multi-instance rate limiting.
  Remediation documented in `production/PHASE24_REDIS_PRODUCTION_ACCEPTANCE.md`;
  not fixed because no authenticated/TLS Redis is available to verify against.
- **Independent backup (BLOCKED):** single physical disk — a same-disk copy is not
  an independent backup; restore test **NOT RUN**. (`PHASE24_BACKUP_REPORT.md`,
  `PHASE24_RESTORE_ACCEPTANCE.md`.)
- **Hosting/domain (recommendation only, BLOCKED):** current 2026 pricing —
  self-managed small VPS (Hetzner CX22 ≈ €4.50/mo) running the existing
  `docker-compose.staging.yml` is the sustainable fit; managed alt ≈ $12–23/mo;
  Vercel Hobby is non-commercial only. No account/plan/domain purchased.
  (`PHASE24_HOSTING_FINAL_COMPARISON.md`, `PHASE24_DOMAIN_CONFIGURATION.md`.)
- **PostgreSQL (BLOCKED):** schema/pool/production plan documented; **no explicit
  `ssl` object in the driver config** — TLS must be verified at deploy; production
  migrations NOT RUN. Live evidence `npm run verify:booking` exit 1 (6 required
  variables missing). (`PHASE24_POSTGRES_PRODUCTION_SETUP.md`,
  `PHASE24_DATABASE_MIGRATION_ACCEPTANCE.md`.)
- **Booking:** local **PASS** (V1–V17 / isolated Postgres); production **BLOCKED**.
  Never print or request a secret; never fake a success path.
  (`PHASE24_BOOKING_PRODUCTION_READINESS.md`, `PHASE24_BOOKING_ENVIRONMENT_VERIFICATION.md`.)
- **Security:** app PASS (headers 12/12, `X-Powered-By` removed); **CSP stays
  Report-Only** (two third-party `'unsafe-eval'` callers; nonce forces dynamic
  rendering); **HSTS stays bare**. Host-level verification BLOCKED.
  (`PHASE24_SECURITY_FINALIZATION.md`, `PHASE24_CSP_ENFORCEMENT_DECISION.md`,
  `PHASE24_HSTS_DOMAIN_VERIFICATION.md`.)
- **Accessibility:** automated axe WCAG 2.2 AA **PASS** (17/17); manual
  screen-reader acceptance **NOT PERFORMED** — not claimed.
  (`PHASE24_SCREEN_READER_SIGNOFF.md`, `PHASE24_ACCESSIBILITY_RELEASE_STATUS.md`.)
- **Field metrics (NOT MEASURED):** adapter opt-in/off, no PII; retention OPEN;
  secure transport BLOCKED. (`PHASE24_FIELD_METRICS_ACTIVATION.md`.)
- **Private staging (prepared, NOT deployed):** loopback-only Compose stack; a
  deployment requires a separate owner instruction containing `AUTHORIZE PRIVATE
  STAGING` naming the target — not provided. Local rehearsal PASS (fresh build +
  isolated Postgres/Redis + synthetic data; all public routes + admin; 9/9 widths).
  (`PHASE24_PRIVATE_STAGING_REHEARSAL.md`, `PHASE24_OWNER_ACTION_REGISTER.md`.)
- Constraint honoured throughout: **no stage, commit, push, merge, rebase or
  deploy**; branch `main` @ `763b6de` unchanged; 0 staged, 33 modified; `git diff
  --check` clean; no secret printed or requested; no blocked/unavailable check
  reported as passed.

## Phase 25 — premium website, WhatsApp inquiries & client-owned Supabase (verified)

- **Scope change.** The project was re-focused from a salon-management platform
  to a **premium marketing website** whose only conversion path is a
  customer-initiated **WhatsApp** enquiry, backed by a **client-owned,
  public-read-only Supabase** content store. See
  `production/PHASE25_NEW_CLIENT_SCOPE.md`.
- **Booking platform retired.** Removed the appointment API, admin booking API,
  `/admin` console, `BookingForm`, `booking-config`, the Postgres application
  layer and the migration runner; dependencies `react-hook-form`,
  `@hookform/resolvers`, `pg`, `@types/pg` and `zod` were dropped. `/booking`
  now permanently redirects to `/contact`. Live contract confirms
  `/api/appointments` and `/api/admin/appointments` return **404**. See
  `production/PHASE25_BOOKING_COMPLEXITY_RETIREMENT.md`.
- **WhatsApp inquiry path.** `src/lib/whatsapp.ts` normalises the number
  (8–15 digits, no leading zero) and builds `wa.me` links with a URL-encoded
  prefilled message; the number is resolved server-side (Supabase →
  server-only env → none) and passed as a prop, never from a `NEXT_PUBLIC_*`
  variable. CTAs sit in the nav, hero, service cards, lookbook, artist profiles,
  contact page, the final homepage CTA and a sticky mobile bar. With no verified
  number the UI shows an honest "not configured" state. See
  `production/PHASE25_WHATSAPP_INQUIRY_IMPLEMENTATION.md`.
- **Client-owned Supabase.** `supabase/migrations/0001_site_content.sql` defines
  six public tables with RLS enabled, select-only policies on `published = true`
  (testimonials additionally require `publication_permission <> 'pending'`) and
  explicit `grant select` to `anon`/`authenticated` — no write grant. The client
  uses the publishable key only; no service-role key, no `@supabase/ssr`. Reads
  fall back per-section to verified local content. See
  `PHASE25_SUPABASE_ARCHITECTURE.md`, `PHASE25_SUPABASE_SECURITY_AND_RLS.md`.
- **Two live design defects fixed.** (1) axe `color-contrast` (2.32:1) on the
  dark enquiry band — `.inquiry-composer` had not re-declared `--surface-raised`,
  so the unconfigured note painted espresso under a dark-bronze eyebrow; fixed by
  re-declaring `--surface-raised: #ebe3d6`. (2) Horizontal overflow of 43px at
  320px — the `.inquiry` two-column grid could not shrink below its 343px
  min-content; fixed by stacking it inside `@media (max-width: 700px)`. See
  `production/PHASE25_PREMIUM_DESIGN_AUDIT.md`,
  `PHASE25_LAYOUT_AND_CONTENT_COMPLETION.md`.
- **Gate result (PASS):** `npm run quality` → **14/14 categories PASS, exit 0**
  (`total=14 pass=14 fail=0 blocked=0 notRun=0 infra=0`; mirrored at
  `production/PHASE25_TEST_MANIFEST.json`). Live API: `/api/health` 200
  (`whatsapp=unconfigured`), retired appointment routes 404. axe WCAG 2.2 AA PASS;
  SEO strict PASS (12 page records); responsive 9 widths PASS; WebGL PASS;
  `npm audit` 0; homepage JS ≈ **426.7 KiB** (budget 720 KiB).
- **Owner dependencies (open, honest):** verified **WhatsApp number** (until then
  the honest unconfigured state is what ships), the **Supabase project**
  (migration apply + Security Advisors + grant verification), **CSP enforcement**
  (Report-Only retained), **manual screen-reader acceptance** (NOT RUN) and
  **real-user Core Web Vitals** (NOT MEASURED — no RUM endpoint).
- Constraint honoured throughout: **no stage, commit, push, merge, rebase, reset,
  clean, stash or deploy**; no historical report deleted; no content invented; no
  secret printed or requested; no blocked/unmeasured check reported as passed.

## Phase 27 — Monday client delivery sprint (verified)

- **Delivery classification: CLIENT-REVIEW-READY (A), not production-ready (B).**
  The complete website is reviewable in a local/authorized preview; it cannot be
  called production-ready while owner inputs are missing. See
  `production/PHASE27_FINAL_HANDOVER.md`.
- **No code change was required this phase.** Recon confirmed the Phase 26 site is
  already complete and coherent (every public route 200; navigation desktop+mobile
  works; no broken links, empty sections, placeholder copy or overflow; `/booking`
  → `/contact`; retired booking APIs 404). Phase 27 was a verify-and-handover
  phase, so the working tree was not modified.
- **Gate result (PASS):** `npm run quality` → **14/14 categories PASS, exit 0**;
  `total=14 pass=14 fail=0 blocked=0 notRun=0 infra=0`; manifest
  `production/MASTER_TEST_MANIFEST.json`. Suites: lint 0/0 · typecheck 0 · unit
  **25** · integration **3** · live API contract (health 200 `content=local` /
  `whatsapp=unconfigured`; retired routes 404) · axe **16** · `npm audit` 0 ·
  headers **12/12** · CSP **report-only** · SEO strict 0/0 (1 config notice) ·
  responsive **9** · WebGL **10** · `next build` 0 · smoke PASS.
- **Full browser suite (PASS):** `npm run test:e2e` → **127 passed** (accessibility
  16 · responsive-routes **90** · smoke 12 · WebGL 10). Homepage JS transfer
  **426.7 KiB** of the **720 KiB** budget.
- **Auxiliary (PASS):** `npm run search:cluster:strict` → **31/31**, FAIL 0, exit 0;
  `npm run audit:media` → **READY**, 22/22 approved-owned, 0 placeholders, exit 0.
- **WhatsApp verified live (no message sent):** `buildWhatsAppLink` produces
  `https://wa.me/<digits>?text=<url-encoded>` for general/service/contact/studio
  messages; invalid (`12345`) and missing numbers → `null`;
  `normalize("+91 98765 43210")` → `919876543210`, leading-zero rejected. The
  number is **NOT CONFIGURED** — every CTA shows the honest unconfigured state.
- **Supabase:** client-owned read-only model unchanged; migration **NOT applied**
  (no authorization); runtime uses the verified local fallback. No second project,
  no service-role key, no write grant for anon.
- **Honest gaps (unchanged, not concealed):** verified WhatsApp number, Supabase
  URL/key + migration authorization, `NEXT_PUBLIC_SITE_URL` (so canonicals/sitemap
  are omitted), approved photography (+ rights/consent), opening hours/phone/email/
  Instagram, service/team/testimonial content, CSP enforcement decision, manual
  screen-reader acceptance (NOT RUN), real-user Core Web Vitals (NOT MEASURED).
- **Sandbox wrapper note:** the wrapper shell returned exit 1 only on a
  post-run restricted font read (`C:\WINDOWS\FONTS\*`) — the gate's own
  `QUALITY GATE EXIT CODE: 0` is authoritative.
- Constraint honoured throughout: **no stage, commit, push, merge, rebase, reset,
  clean, stash or deploy**; branch `main` @ `763b6de` unchanged; no historical
  report rewritten or deleted; no content invented; no secret printed or
  requested; no blocked/unmeasured check reported as passed.

## Phase 28 — production activation & final launch verification (verified)

- **Classification: A — CLIENT-REVIEW-READY** (not B / not C). Every independent
  task was completed; the site was **not** deployed because the owner inputs are
  still missing. See `production/PHASE28_FINAL_LAUNCH_REPORT.md` and the
  client-facing `production/PHASE28_CLIENT_HANDOVER.md`.
- **No owner configuration exists.** Only `.env.example` is present (no `.env`);
  the Supabase URL/key, `WHATSAPP_NUMBER`, `NEXT_PUBLIC_SITE_URL` and any hosting
  provider are all unset, so the app serves the verified in-repo fallback
  (`/api/health` → `content=local`, `whatsapp=unconfigured`). No code change was
  required — this was a configuration/integration/verification phase.
- **Owner-input audit (28A):** all critical inputs **MISSING / not authorized** —
  verified WhatsApp number, Supabase URL + publishable key, migration
  authorization, production site URL, hosting/domain, deployment authorization.
  Available & verified: salon name + Seawoods West address only.
- **Gate result (PASS):** `npm run quality` → **14/14 categories PASS, exit 0**;
  `total=14 pass=14 fail=0 blocked=0 notRun=0 infra=0`; manifest
  `production/MASTER_TEST_MANIFEST.json`. Suites: lint 0 · typecheck 0 · unit ·
  integration · live API contract (health 200; retired + unknown routes 404) ·
  axe **16** · `npm audit` **0** · headers **12/12** · CSP **report-only** · SEO
  strict 0/0 (1 config notice) · responsive **9** · WebGL **10** · `next build` 0 ·
  smoke PASS.
- **Full browser suite (PASS):** `npm run test:e2e` → **127 passed** (accessibility
  incl. keyboard/focus/reduced-motion/structure, responsive-routes, smoke, WebGL).
  Homepage JS transfer **426.7 KiB** of the **720 KiB** budget.
- **Auxiliary (PASS):** `npm run search:cluster:strict` → **31/31**, FAIL 0, exit 0
  (PASS 1 · PARTIAL 20 · OWNER ACTION 6 · NOT MEASURED 4); `npm run audit:media` →
  **READY**, 22/22 approved-owned, 0 placeholders, exit 0 (7 non-blocking
  repeated-source warnings).
- **WhatsApp (28B):** number **NOT CONFIGURED** — every CTA shows the honest state.
  All eight surfaces verified in source; link generation re-verified live (no
  message sent): digits-only international, leading `0` rejected, leading `00`
  stripped, message URL-encoded, invalid/missing → `null`. No Business API, no
  webhook, no test message.
- **Supabase (28C):** migration **reviewed and safe** (additive, `create table if
  not exists`, no destructive DDL, RLS on all six tables, select-only policies,
  `grant select` only, no anon writes/uploads) but **NOT APPLIED** (not
  authorized). Supabase CLI is **not installed** → apply via the Dashboard SQL
  Editor or install the CLI. Live connectivity/RLS verification **BLOCKED**;
  failure-state behaviour verified by the integration test instead.
- **Security (28F):** headers 12/12; **CSP stays Report-Only** (a nonce forces
  dynamic rendering — not enabled blindly); **HSTS stays bare**; no secrets in
  source; no public writes; only `/api/health` + `/og-image.png` route handlers;
  retired booking APIs 404; all `target="_blank"` links carry `rel`
  (`noopener noreferrer`/`noreferrer`); no `localhost` in `src/`; `npm audit` 0.
- **SEO/hosting (28E):** `NEXT_PUBLIC_SITE_URL` unset → canonicals/OG/sitemap
  omitted (no invented host, no localhost in metadata); SEO strict 0/0. No hosting
  provider declared (only a provider-neutral `Dockerfile`); no domain purchased.
- **Accessibility (28G):** automated axe WCAG 2.2 AA **16/16** incl. keyboard
  operability + focus visibility + reduced motion + one `<main>`/one `<h1>`.
  **Manual screen-reader acceptance NOT RUN**; **real-user Core Web Vitals NOT
  MEASURED** (no RUM endpoint); **screenshots NOT captured/reviewed** — none claimed.
- **Deployment (28I):** **NOT performed** — conditions 1–5, 8, 9 unmet (no
  authorization, target, env, number or migration approval). No rollback required.
- **Sandbox wrapper note:** the wrapper returned exit 1 only on a post-run
  restricted font/AppData read **outside the repo**; the gate's own
  `QUALITY GATE EXIT CODE: 0` and Playwright's `127 passed` are authoritative —
  reported separately, never as an application failure or pass.
- Constraint honoured throughout: **no stage, commit, push, merge, rebase, reset,
  clean, stash or deploy**; branch `main` @ `763b6de` unchanged; no historical
  report rewritten or deleted; no content invented; no secret printed or
  requested; no blocked/unmeasured check reported as passed.


## Phase 32 — complete experience refinement (15 December 2026)

- Feature branch: `feat/complete-luxury-experience-upgrade`, based on current main after PR #29.
- Added shared CSS finishing layer in `src/app/globals.css` for responsive content gutters, section rhythm, navigation states, homepage type/CTA composition, service and gallery media interaction, service row mobile reflow, contact/journal/footer spacing, visible focus and reduced-motion handling.
- Reference synthesis is recorded in `docs/REFERENCE_DESIGN_ANALYSIS.md`; implementation scope in `docs/COMPLETE_EXPERIENCE_UPGRADE.md`; release checklist in `production/PHASE32_COMPLETE_EXPERIENCE_QA.md`.
- Preserve all established facts and integration boundaries. No backend/Supabase/database/API/auth/payment/CRM/booking/env/deployment changes and no new dependencies.
- Do not mark this phase production-ready until local lint, typecheck, tests, build, responsive browser QA and Vercel preview inspection are complete.
