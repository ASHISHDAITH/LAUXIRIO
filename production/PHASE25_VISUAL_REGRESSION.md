# Phase 25 — Visual regression

## 1. Method

Visual and layout integrity is verified with the Playwright suites against a
**fresh production build**, using the locally installed Chrome
(`channel: "chrome"`, software WebGL via
`--enable-unsafe-swiftshader --use-angle=swiftshader`). No screenshots are
committed as evidence of correctness; the assertions are structural (overflow,
broken images, headings, scene state, console errors).

## 2. Widths and routes

- **Nine acceptance widths:** 320 / 360 / 390 / 430 / 768 / 1024 / 1280 / 1440 /
  1920px.
- **Public routes:** the nine indexable routes plus the linked journal article
  previews.

Per width the suites assert: HTTP 200, **no horizontal overflow (≤ 1px)**, no
broken images, **exactly one `<h1>`**, no significant console errors, no page
exceptions and no hydration errors. `tests/e2e/responsive-routes.spec.ts` covers
every real public route at all nine widths.

## 3. Result

- **Responsive Playwright (9 widths) — PASS** (quality-gate category 11).
- **Production smoke — PASS** (category 14).
- Horizontal overflow is **0** at 320/360/390/430px after the enquiry-band fix
  (see `PHASE25_LAYOUT_AND_CONTENT_COMPLETION.md` §3.1).
- No broken images and no significant console errors across the route set.

## 4. WebGL scene

`tests/e2e/webgl.spec.ts` — **PASS** (category 12). Readiness is trusted only
after a genuine composited `useFrame` frame, exposed as
`data-scene-status` (`booting | ready | fallback | webgl-failed | timeout`); a
mounted `<canvas>` alone is never treated as proof of rendering. Software-
rendering noise is allow-listed and infrastructure limits are distinguished from
application defects.

## 5. Accessibility in the regression set

axe WCAG 2.2 AA — **PASS** (category 6) after the dark-band contrast fix.
Reduced-motion rendering is clean.

## 6. Rendering contract preserved

The Phase 19 art direction is preserved (dark/light alternation, warm-material
palette, one image grade). The Phase 25 deltas are confined to the booking-to-
WhatsApp copy rewrite, the enquiry-band layout/contrast fixes, and the removal of
the retired booking UI. The WebGL hero keeps its poster fallback beneath it.

## 7. Honest limits

- **Human aesthetic sign-off on the responsive captures is outstanding.** The
  regression is structural and automated; it is not a designer's approval.
- These are **lab** results. Real-user Core Web Vitals remain NOT MEASURED.
- The verification proves that nothing regressed in geometry, integrity and the
  accessibility contract; it does not assert subjective beauty.
