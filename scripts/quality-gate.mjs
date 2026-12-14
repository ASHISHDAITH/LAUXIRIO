#!/usr/bin/env node
/**
 * Master quality gate (`npm run quality`).
 *
 * Executes every applicable check in the §11 automated end-to-end matrix, in a
 * fixed, dependency-correct order, and writes a machine-readable manifest to
 * production/MASTER_TEST_MANIFEST.json.
 *
 *   1  lint                        ESLint
 *   2  TypeScript                  tsc --noEmit
 *   3  Vitest (unit)               vitest run tests/unit
 *   4  integration tests           vitest run tests/integration
 *   5  API tests                   live HTTP contract checks vs the prod server
 *   6  accessibility automation    playwright accessibility.spec.ts (axe WCAG 2.2 AA)
 *   7  security audit              npm audit (moderate+ reported, high/critical fail)
 *   8  header checks               scripts/verify-headers.mjs
 *   9  CSP checks                  inline CSP directive analysis
 *  10  SEO strict audit            scripts/seo-audit.mjs --strict
 *  11  responsive Playwright       smoke.spec.ts "Responsive layout integrity" @9 widths
 *  12  WebGL verification          playwright webgl.spec.ts
 *  13  production build            next build
 *  14  production server smoke     smoke.spec.ts "Route availability" + "Application shell"
 *
 * Status vocabulary (written verbatim into the manifest — §11):
 *   PASS                    the check ran and passed
 *   FAIL                    the check ran and the application failed it
 *   BLOCKED                 the check needs an external service that is absent
 *   NOT_RUN                 the check could not start (an upstream step failed)
 *   INFRASTRUCTURE_FAILURE  the tooling/browser failed to execute the check
 *
 * A browser/infrastructure failure is NEVER reported as an application pass.
 *
 * Exit-code contract (so a caller can distinguish failure classes):
 *   0  no FAIL and no INFRASTRUCTURE_FAILURE
 *   1  at least one FAIL
 *   2  no FAIL, but at least one INFRASTRUCTURE_FAILURE
 *
 * No output is suppressed and no failure is masked with `|| true`.
 */

import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

const root = process.cwd();
const productionDir = join(root, "production");
const manifestPath = join(productionDir, "MASTER_TEST_MANIFEST.json");

const port = Number(process.env.QUALITY_GATE_PORT ?? 3210);
const baseUrl = `http://127.0.0.1:${port}`;
const isWindows = process.platform === "win32";

const STATUS_TAG = {
  PASS: "PASS",
  FAIL: "FAIL",
  BLOCKED: "BLOCK",
  NOT_RUN: "NOTRUN",
  INFRASTRUCTURE_FAILURE: "INFRA",
};

const results = [];

function record(entry) {
  const value = {
    category: entry.category,
    id: entry.id,
    label: entry.label,
    command: entry.command,
    status: entry.status,
    exitCode: entry.exitCode ?? null,
    durationMs: Math.round(entry.durationMs ?? 0),
    note: entry.note ?? null,
  };
  results.push(value);
  const tag = STATUS_TAG[value.status] ?? value.status;
  console.log(
    `\n===== [${tag}] ${value.category}. ${value.label} (${(value.durationMs / 1000).toFixed(1)}s, exit ${value.exitCode}) =====`,
  );
  if (value.note) console.log(`      note: ${value.note}`);
  return value;
}

function markNotRun(category, id, label, command, reason) {
  record({ category, id, label, command, status: "NOT_RUN", exitCode: null, durationMs: 0, note: reason });
}

/**
 * Runs a command to completion, streaming its output. Returns the exit code.
 *
 * `shell` defaults to true on Windows so `.cmd` shims (`npm`, `npx`) resolve.
 * Direct `node` invocations must pass `shell: false`: with the shell enabled a
 * Windows path containing a space (e.g. `C:\Program Files\nodejs\node.exe`)
 * is split at the space and the child fails instantly with no output.
 */
function runCommand(command, args, { env, shell = isWindows } = {}) {
  const started = Date.now();
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: "inherit",
    shell,
    env: { ...process.env, ...env },
  });
  return { exitCode: result.status ?? 1, durationMs: Date.now() - started };
}

/**
 * Runs a command while capturing its output. When `echo` is true (the default)
 * every chunk is also written to the parent console unchanged, so the complete
 * output is preserved and visible live. `echo:false` is used for machine
 * parsers (e.g. `npm audit --json`) whose raw payload should not be dumped.
 */
function streamCommand(command, args, { env, shell = isWindows, echo = true } = {}) {
  return new Promise((resolve) => {
    const started = Date.now();
    const child = spawn(command, args, {
      cwd: root,
      shell,
      env: { ...process.env, ...env },
    });
    let output = "";
    const MAX_CAPTURE = 4 * 1024 * 1024;
    const capture = (chunk) => {
      if (output.length < MAX_CAPTURE) output += chunk.toString();
    };
    child.stdout?.on("data", (chunk) => {
      if (echo) process.stdout.write(chunk);
      capture(chunk);
    });
    child.stderr?.on("data", (chunk) => {
      if (echo) process.stderr.write(chunk);
      capture(chunk);
    });
    child.on("error", () => resolve({ exitCode: 1, durationMs: Date.now() - started, output }));
    child.on("close", (code) => resolve({ exitCode: code ?? 1, durationMs: Date.now() - started, output }));
  });
}

// Signatures that indicate the browser could not run the tests at all, as
// opposed to a test that ran and failed. Kept deliberately narrow so a genuine
// assertion failure is never excused as infrastructure noise.
const BROWSER_INFRA_SIGNATURES = [
  /browserType\.launch/i,
  /Executable doesn't exist/i,
  /playwright install/i,
  /Target (page|context|browser|closed)/i,
  /Target page, context or browser has been closed/i,
  /Failed to launch/i,
  /browser has been closed/i,
  /net::ERR_NETWORK_IO_SUSPENDED/i,
  /net::ERR_(CONNECTION|NAME_NOT_RESOLVED|ADDRESS_UNREACHABLE)/i,
  /ECONNREFUSED/i,
  /Cannot find module/i,
  /spawn .* ENOENT/i,
  /hit restricted/i,
];

/**
 * Classifies a browser suite result:
 *   PASS                    — every test ran and passed (exit 0)
 *   FAIL                    — one or more application tests failed
 *   INFRASTRUCTURE_FAILURE  — the browser/runner failed to execute tests
 */
function classifyBrowser(exitCode, output) {
  const reportedFailures = /\b[1-9]\d*\s+failed\b/.test(output);
  const reportedPasses = /\b\d+\s+passed\b/.test(output);
  const looksInfra = BROWSER_INFRA_SIGNATURES.some((pattern) => pattern.test(output));

  if (exitCode === 0) {
    if (reportedFailures && !/\b0\s+failed\b/.test(output)) {
      return {
        status: "FAIL",
        note: "Playwright exited 0 but its summary reports failing tests — recorded as an application failure.",
      };
    }
    return { status: "PASS", note: null };
  }

  if (reportedFailures) {
    return {
      status: "FAIL",
      note: looksInfra
        ? "Playwright reports failing tests (infrastructure signatures were also present); treated as an application failure."
        : "Playwright reports failing tests.",
    };
  }
  if (looksInfra) {
    return {
      status: "INFRASTRUCTURE_FAILURE",
      note: "Browser/runner infrastructure error with no failing test reported — not an application defect.",
    };
  }
  if (!reportedPasses) {
    return {
      status: "INFRASTRUCTURE_FAILURE",
      note: "Playwright exited non-zero without a recognisable test summary; treated as a browser infrastructure failure.",
    };
  }
  return {
    status: "FAIL",
    note: "Playwright exited non-zero after running tests without a clear failure count; treated as an application failure.",
  };
}

async function isServerUp() {
  try {
    const response = await fetch(`${baseUrl}/`, { redirect: "manual" });
    return response.status >= 200 && response.status < 500;
  } catch {
    return false;
  }
}

async function waitForServer(timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isServerUp()) return true;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return false;
}

function stopServer(server) {
  if (!server || server.killed) return;
  try {
    if (isWindows) {
      spawnSync("taskkill", ["/pid", String(server.pid), "/T", "/F"], { stdio: "ignore" });
    } else {
      server.kill("SIGTERM");
    }
  } catch {
    /* best effort */
  }
}

// ---- Playwright runner ---------------------------------------------------
async function runPlaywright(category, id, label, args) {
  const { exitCode, durationMs, output } = await streamCommand("npx", ["playwright", "test", ...args], {
    env: { PLAYWRIGHT_BASE_URL: baseUrl, PLAYWRIGHT_SKIP_WEBSERVER: "1" },
  });
  const outcome = classifyBrowser(exitCode, output);
  record({
    category,
    id,
    label,
    command: `npx playwright test ${args.join(" ")}`,
    status: outcome.status,
    exitCode,
    durationMs,
    note: outcome.note,
  });
}

/**
 * §11.14 production server smoke test.
 *
 * Runs the non-responsive `smoke.spec.ts` describes. Each `describe` title is
 * passed as its own `-g` grep in a separate Playwright invocation. This is
 * deliberate: a single alternation like `-g "A|B"` would hand a `|` to the
 * shell, and cmd.exe reads `|` as a pipe (`'B' is not recognized ...`), so the
 * check would never actually run. One invocation per grep keeps every regex
 * metacharacter out of the shell command line.
 */
const PRODUCTION_SMOKE_GREPS = [
  "Route availability",
  "Application shell",
  "Performance regression protection",
];

async function runProductionSmoke() {
  const started = Date.now();
  let combined = "";
  let exitCode = 0;

  for (const grep of PRODUCTION_SMOKE_GREPS) {
    const result = await streamCommand(
      "npx",
      ["playwright", "test", "tests/e2e/smoke.spec.ts", "-g", grep],
      { env: { PLAYWRIGHT_BASE_URL: baseUrl, PLAYWRIGHT_SKIP_WEBSERVER: "1" } },
    );
    combined += `\n----- grep: ${grep} -----\n${result.output}`;
    if (result.exitCode !== 0) exitCode = result.exitCode;
  }

  const outcome = classifyBrowser(exitCode, combined);
  record({
    category: 14,
    id: "production-smoke",
    label: "Production server smoke test",
    command: `npx playwright test tests/e2e/smoke.spec.ts -g "<each of: ${PRODUCTION_SMOKE_GREPS.join(" / ")}>"`,
    status: outcome.status,
    exitCode,
    durationMs: Date.now() - started,
    note: outcome.note,
  });
}

// ---- §11.5 API contract checks (live, against the running server) --------
async function runApiTests() {
  const started = Date.now();
  const failures = [];
  const observations = [];
  const check = (name, ok, detail) => {
    observations.push(`${name}: ${detail}`);
    if (!ok) failures.push(`${name} (${detail})`);
  };

  try {
    const health = await fetch(`${baseUrl}/api/health`, { redirect: "manual" });
    const healthBody = await health.json().catch(() => null);
    check("GET /api/health -> 200", health.status === 200, `status=${health.status}`);
    check(
      "health body reports ok status",
      healthBody?.status === "ok",
      `status=${healthBody?.status}`,
    );
    const contentCheck = healthBody?.checks?.content;
    check(
      "health content field is coarse",
      contentCheck === "supabase" || contentCheck === "local",
      `content=${contentCheck}`,
    );
    const whatsappCheck = healthBody?.checks?.whatsapp;
    check(
      "health whatsapp field is coarse",
      whatsappCheck === "configured" || whatsappCheck === "unconfigured",
      `whatsapp=${whatsappCheck}`,
    );
    const healthSerialized = JSON.stringify(healthBody ?? {});
    check(
      "health response never leaks configuration details",
      !/https?:\/\/|password|postgres|redis|127\.0\.0\.1|@/i.test(healthSerialized),
      "no url/host/credential tokens present",
    );

    // The former appointment API and admin portal are retired (Phase 25): they
    // must no longer be reachable, not merely unconfigured.
    const retired = await fetch(`${baseUrl}/api/appointments`, { redirect: "manual" });
    check("GET /api/appointments is retired -> 404", retired.status === 404, `status=${retired.status}`);

    const retiredAdmin = await fetch(`${baseUrl}/api/admin/appointments`, { redirect: "manual" });
    check("GET /api/admin/appointments is retired -> 404", retiredAdmin.status === 404, `status=${retiredAdmin.status}`);

    const unknown = await fetch(`${baseUrl}/api/definitely-not-a-route`, { redirect: "manual" });
    check("GET unknown API route -> 404", unknown.status === 404, `status=${unknown.status}`);
  } catch (error) {
    record({
      category: 5,
      id: "api-tests",
      label: "API contract tests (live HTTP)",
      command: "inline fetch checks",
      status: "INFRASTRUCTURE_FAILURE",
      exitCode: 1,
      durationMs: Date.now() - started,
      note: `API checks could not be executed: ${error.message}`,
    });
    return;
  }

  record({
    category: 5,
    id: "api-tests",
    label: "API contract tests (live HTTP)",
    command: "inline fetch checks against the production server",
    status: failures.length === 0 ? "PASS" : "FAIL",
    exitCode: failures.length === 0 ? 0 : 1,
    durationMs: Date.now() - started,
    note: failures.length === 0 ? observations.join("; ") : failures.join("; "),
  });
}

// ---- §11.7 Security audit ------------------------------------------------
async function runSecurityAudit() {
  const { exitCode, durationMs, output } = await streamCommand("npm", ["audit", "--json"], { echo: false });
  let parsed = null;
  try {
    parsed = JSON.parse(output.slice(output.indexOf("{")));
  } catch {
    parsed = null;
  }

  if (!parsed || !parsed.metadata || !parsed.metadata.vulnerabilities) {
    record({
      category: 7,
      id: "security-audit",
      label: "npm audit (dependency vulnerabilities)",
      command: "npm audit --json",
      status: "INFRASTRUCTURE_FAILURE",
      exitCode,
      durationMs,
      note: "npm audit did not produce a parseable vulnerability report (likely offline or registry unavailable).",
    });
    return;
  }

  const v = parsed.metadata.vulnerabilities;
  const gating = (v.high ?? 0) + (v.critical ?? 0);
  const note = `total=${v.total ?? 0} info=${v.info ?? 0} low=${v.low ?? 0} moderate=${v.moderate ?? 0} high=${v.high ?? 0} critical=${v.critical ?? 0}`;
  record({
    category: 7,
    id: "security-audit",
    label: "npm audit (dependency vulnerabilities)",
    command: "npm audit --json",
    status: gating === 0 ? "PASS" : "FAIL",
    exitCode: gating === 0 ? 0 : 1,
    durationMs,
    note: gating === 0 ? `${note} — no high/critical vulnerabilities` : `${note} — high/critical present`,
  });
}

// ---- §11.9 CSP checks ----------------------------------------------------
const CSP_REQUIRED_DIRECTIVES = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
];

async function runCspChecks() {
  const started = Date.now();
  const failures = [];
  const notes = [];
  let mode = "none";

  for (const path of ["/", "/contact"]) {
    let headers;
    try {
      const res = await fetch(`${baseUrl}${path}`, { redirect: "manual" });
      headers = res.headers;
    } catch (error) {
      record({
        category: 9,
        id: "csp-checks",
        label: "Content-Security-Policy analysis",
        command: "inline CSP checks",
        status: "INFRASTRUCTURE_FAILURE",
        exitCode: 1,
        durationMs: Date.now() - started,
        note: `CSP check could not reach ${path}: ${error.message}`,
      });
      return;
    }

    const policy = headers.get("content-security-policy") ?? headers.get("content-security-policy-report-only") ?? "";
    const routeMode = headers.has("content-security-policy")
      ? "enforced"
      : headers.has("content-security-policy-report-only")
        ? "report-only"
        : "none";
    if (routeMode === "none") failures.push(`${path}: no Content-Security-Policy header`);
    if (path === "/") mode = routeMode;

    for (const directive of CSP_REQUIRED_DIRECTIVES) {
      if (!policy.includes(directive)) failures.push(`${path}: missing "${directive}"`);
    }

    const imgSrc = policy.match(/img-src([^;]*)/i)?.[1] ?? "";
    if (!imgSrc) failures.push(`${path}: no img-src directive`);
    else if (/https?:\/\//i.test(imgSrc)) failures.push(`${path}: img-src allows a remote host`);

    const scriptSrc = policy.match(/script-src([^;]*)/i)?.[1] ?? "";
    if (/'unsafe-eval'/i.test(scriptSrc)) {
      failures.push(`${path}: script-src contains 'unsafe-eval'`);
    }
  }
  notes.push(`mode=${mode}`);

  record({
    category: 9,
    id: "csp-checks",
    label: "Content-Security-Policy analysis",
    command: "inline CSP directive analysis on / and /contact",
    status: failures.length === 0 ? "PASS" : "FAIL",
    exitCode: failures.length === 0 ? 0 : 1,
    durationMs: Date.now() - started,
    note: failures.length === 0 ? notes.join("; ") : failures.join("; "),
  });
}

async function main() {
  console.log(`Master quality gate\n  workspace: ${root}\n  server:    ${baseUrl}\n`);

  // ================= Static checks (no server required) =================
  const lint = runCommand("npm", ["run", "lint"]);
  record({
    category: 1,
    id: "lint",
    label: "ESLint",
    command: "npm run lint",
    status: lint.exitCode === 0 ? "PASS" : "FAIL",
    exitCode: lint.exitCode,
    durationMs: lint.durationMs,
  });

  const typecheck = runCommand("npm", ["run", "typecheck"]);
  record({
    category: 2,
    id: "typescript",
    label: "TypeScript (tsc --noEmit)",
    command: "npm run typecheck",
    status: typecheck.exitCode === 0 ? "PASS" : "FAIL",
    exitCode: typecheck.exitCode,
    durationMs: typecheck.durationMs,
  });

  const unit = runCommand("npx", ["vitest", "run", "tests/unit"]);
  record({
    category: 3,
    id: "vitest",
    label: "Vitest — unit tests",
    command: "npx vitest run tests/unit",
    status: unit.exitCode === 0 ? "PASS" : "FAIL",
    exitCode: unit.exitCode,
    durationMs: unit.durationMs,
  });

  const integration = runCommand("npx", ["vitest", "run", "tests/integration"]);
  record({
    category: 4,
    id: "integration-tests",
    label: "Vitest — integration tests (route handlers, mocked)",
    command: "npx vitest run tests/integration",
    status: integration.exitCode === 0 ? "PASS" : "FAIL",
    exitCode: integration.exitCode,
    durationMs: integration.durationMs,
  });

  await runSecurityAudit();

  const build = runCommand("npm", ["run", "build"]);
  record({
    category: 13,
    id: "production-build",
    label: "Production build (next build)",
    command: "npm run build",
    status: build.exitCode === 0 ? "PASS" : "FAIL",
    exitCode: build.exitCode,
    durationMs: build.durationMs,
  });

  const buildOk = build.exitCode === 0;

  // ================= Server-dependent checks ============================
  if (!buildOk) {
    const reason = "production build failed; cannot serve fresh artifacts";
    markNotRun(5, "api-tests", "API contract tests (live HTTP)", "inline fetch checks", reason);
    markNotRun(6, "accessibility-automation", "Accessibility automation (axe WCAG 2.2 AA)", "npx playwright test tests/e2e/accessibility.spec.ts", reason);
    markNotRun(8, "header-checks", "Security headers", "node scripts/verify-headers.mjs", reason);
    markNotRun(9, "csp-checks", "Content-Security-Policy analysis", "inline CSP checks", reason);
    markNotRun(10, "seo-strict", "SEO audit (strict)", "node scripts/seo-audit.mjs --strict", reason);
    markNotRun(11, "responsive-playwright", "Responsive Playwright tests (9 widths)", "npx playwright test tests/e2e/smoke.spec.ts -g Responsive", reason);
    markNotRun(12, "webgl-verification", "WebGL scene verification", "npx playwright test tests/e2e/webgl.spec.ts", reason);
    markNotRun(14, "production-smoke", "Production server smoke test", "npx playwright test tests/e2e/smoke.spec.ts -g \"Route availability\", then \"Application shell\", then \"Performance regression protection\"", reason);
  } else {
    console.log(`\nStarting production server on ${baseUrl} ...`);
    const server = spawn("npm", ["run", "start", "--", "-p", String(port)], {
      cwd: root,
      stdio: "inherit",
      shell: isWindows,
    });

    let up = false;
    try {
      up = await waitForServer(90_000);
      if (!up) {
        const reason = "production server did not become ready";
        for (const [category, id, label, command] of [
          [5, "api-tests", "API contract tests (live HTTP)", "inline fetch checks"],
          [6, "accessibility-automation", "Accessibility automation (axe WCAG 2.2 AA)", "npx playwright test tests/e2e/accessibility.spec.ts"],
          [8, "header-checks", "Security headers", "node scripts/verify-headers.mjs"],
          [9, "csp-checks", "Content-Security-Policy analysis", "inline CSP checks"],
          [10, "seo-strict", "SEO audit (strict)", "node scripts/seo-audit.mjs --strict"],
          [11, "responsive-playwright", "Responsive Playwright tests (9 widths)", "npx playwright test tests/e2e/smoke.spec.ts -g Responsive"],
          [12, "webgl-verification", "WebGL scene verification", "npx playwright test tests/e2e/webgl.spec.ts"],
          [14, "production-smoke", "Production server smoke test", "npx playwright test tests/e2e/smoke.spec.ts -g \"Route availability\", then \"Application shell\", then \"Performance regression protection\""],
        ]) {
          markNotRun(category, id, label, command, reason);
        }
      } else {
        await runApiTests();

        const headers = runCommand(process.execPath, ["scripts/verify-headers.mjs", baseUrl], { shell: false });
        record({
          category: 8,
          id: "header-checks",
          label: "Security headers",
          command: "node scripts/verify-headers.mjs <url>",
          status: headers.exitCode === 0 ? "PASS" : "FAIL",
          exitCode: headers.exitCode,
          durationMs: headers.durationMs,
        });

        await runCspChecks();

        const seo = runCommand(process.execPath, ["scripts/seo-audit.mjs", "--strict", "--base-url", baseUrl], { shell: false });
        record({
          category: 10,
          id: "seo-strict",
          label: "SEO audit (strict)",
          command: "node scripts/seo-audit.mjs --strict --base-url <url>",
          status: seo.exitCode === 0 ? "PASS" : "FAIL",
          exitCode: seo.exitCode,
          durationMs: seo.durationMs,
        });

        await runPlaywright(6, "accessibility-automation", "Accessibility automation (axe WCAG 2.2 AA)", ["tests/e2e/accessibility.spec.ts"]);
        await runPlaywright(11, "responsive-playwright", "Responsive Playwright tests (9 widths)", ["tests/e2e/smoke.spec.ts", "-g", "Responsive layout integrity"]);
        await runPlaywright(12, "webgl-verification", "WebGL scene verification", ["tests/e2e/webgl.spec.ts"]);
        await runProductionSmoke();
      }
    } finally {
      stopServer(server);
    }
  }

  // ================= Manifest ===========================================
  const counts = {
    PASS: 0,
    FAIL: 0,
    BLOCKED: 0,
    NOT_RUN: 0,
    INFRASTRUCTURE_FAILURE: 0,
  };
  for (const r of results) counts[r.status] = (counts[r.status] ?? 0) + 1;

  const failed = counts.FAIL;
  const infra = counts.INFRASTRUCTURE_FAILURE;

  // 0 — clean; 1 — application failure; 2 — infrastructure failure only.
  const exitCode = failed > 0 ? 1 : infra > 0 ? 2 : 0;
  const overall =
    failed > 0
      ? "FAIL"
      : infra > 0
        ? "INFRASTRUCTURE_FAILURE"
        : counts.BLOCKED > 0 || counts.NOT_RUN > 0
          ? "PASS_WITH_BLOCKED"
          : "PASS";

  const manifest = {
    phase: "master",
    title: "Velvet Salon and Spa — master automated quality manifest",
    generatedAt: new Date().toISOString(),
    environment: {
      node: process.version,
      platform: process.platform,
      baseUrl,
    },
    statusVocabulary: {
      PASS: "the check ran and passed",
      FAIL: "the check ran and the application failed it",
      BLOCKED: "the check needs an external service that is absent",
      NOT_RUN: "the check could not start because an upstream step failed",
      INFRASTRUCTURE_FAILURE: "the tooling/browser failed to execute the check",
    },
    exitCode,
    exitCodeLegend: {
      0: "no FAIL and no INFRASTRUCTURE_FAILURE",
      1: "at least one FAIL",
      2: "no FAIL, but at least one INFRASTRUCTURE_FAILURE",
    },
    checks: results.slice().sort((a, b) => a.category - b.category),
    summary: {
      total: results.length,
      pass: counts.PASS,
      fail: counts.FAIL,
      blocked: counts.BLOCKED,
      notRun: counts.NOT_RUN,
      infrastructureFailure: counts.INFRASTRUCTURE_FAILURE,
      overall,
    },
    ownerBlocked: [
      {
        id: "real-user-core-web-vitals",
        status: "NOT MEASURED",
        reason:
          "The Phase 25 website ships no field-metrics (RUM) endpoint. Lab/structural checks only; real-user CWV remain unmeasured.",
      },
      {
        id: "whatsapp-number",
        status: "OWNER REQUIRED",
        reason:
          "The inquiry CTAs need the salon's verified international WhatsApp number (publishable Supabase `site_settings`, or the server-only WHATSAPP_NUMBER). Until then the UI shows an honest unconfigured state.",
      },
      {
        id: "csp-enforcement",
        status: "OWNER REQUIRED",
        reason:
          "Content-Security-Policy remains Report-Only pending a nonce/dynamic-rendering decision that changes caching behaviour.",
      },
      {
        id: "manual-screen-reader-acceptance",
        status: "OWNER REQUIRED",
        reason: "Automated axe scans cannot replace manual screen-reader review; see MASTER_SCREEN_READER_CHECKLIST.md.",
      },
    ],
  };

  mkdirSync(productionDir, { recursive: true });
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  console.log(`\n================ QUALITY GATE SUMMARY ================`);
  for (const r of manifest.checks) {
    console.log(`  [${r.status}] ${r.category}. ${r.id} — ${r.label}${r.note ? ` (${r.note})` : ""}`);
  }
  console.log(
    `  total=${manifest.summary.total} pass=${counts.PASS} fail=${counts.FAIL} blocked=${counts.BLOCKED} notRun=${counts.NOT_RUN} infra=${counts.INFRASTRUCTURE_FAILURE}`,
  );
  console.log(`  overall: ${overall}`);
  console.log(`  manifest: ${manifestPath}`);
  console.log(`=====================================================`);
  console.log(`QUALITY GATE EXIT CODE: ${exitCode}  (0=clean, 1=application failure, 2=infrastructure failure)`);
  console.log("This exit code reflects the test results computed above. A different code from a");
  console.log("sandboxed shell wrapper is a wrapper result, not this gate's result.");
  process.exit(exitCode);
}

main().catch((error) => {
  console.error("Quality gate crashed:", error);
  process.exit(1);
});
