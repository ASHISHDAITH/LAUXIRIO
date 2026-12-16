#!/usr/bin/env node

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const inputPath = resolve(process.argv[2] ?? "reports/search-visibility/geo-audit.json");
const outputPath = resolve(process.argv[3] ?? "reports/search-visibility/DAILY-REPORT.md");

function list(values) {
  return Array.isArray(values) && values.length ? values : [];
}

function markdownCell(value) {
  return String(value ?? "").replaceAll("|", "\\|").replace(/\s+/g, " ").trim();
}

let audit;
try {
  audit = JSON.parse(await readFile(inputPath, "utf8"));
} catch (error) {
  const report = [
    "# Daily search visibility report",
    "",
    "The live GEO audit did not produce a readable JSON envelope.",
    "",
    `Reason: ${error.message}`,
    "",
    "Check the failed GitHub Actions step and the uploaded logs. No score is reported.",
    "",
  ].join("\n");
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, report, "utf8");
  process.exit(0);
}

const scores = audit.scores ?? {};
const categories = scores.categories ?? {};
const crawl = audit.crawl ?? {};
const evidence = audit.evidence ?? {};
const robots = crawl.robots ?? {};
const access = list(robots.access);
const criticalBlocked = list(
  audit.signals?.find((signal) => signal.id === "technical.crawler_access")?.detail?.blocked_critical,
);
const trainingBlocked = list(
  audit.signals?.find((signal) => signal.id === "technical.crawler_access")?.detail?.blocked_training_only,
);
const findings = list(audit.findings).slice(0, 10);
const pagesFailed = list(evidence.pages_failed);
const categoryRows = Object.entries(categories).map(
  ([name, value]) => `| ${markdownCell(name)} | ${markdownCell(value)} / 100 |`,
);
const missingSignals = list(audit.completeness?.missing);
const observedAt = audit.observed_at ?? new Date().toISOString();
const scoreText =
  typeof scores.composite === "number"
    ? `${scores.composite}/100 (${scores.tier ?? "tier not supplied"})`
    : "Not produced";

const report = [
  "# Daily search visibility report",
  "",
  `- Observed: ${observedAt}`,
  `- Site: ${crawl.start_url ?? "Not recorded"}`,
  `- GEO readiness: ${scoreText}`,
  `- Evidence: ${evidence.stamp ?? "Not recorded"}`,
  `- Crawl coverage: ${crawl.pages_ok ?? evidence.pages_ok ?? 0} successful / ${crawl.pages_crawled ?? "unknown"} crawled`,
  `- Failed pages: ${pagesFailed.length}`,
  "",
  "## Category results",
  "",
  "| Category | Result |",
  "|---|---:|",
  ...(categoryRows.length ? categoryRows : ["| No category scores | Not available |"]),
  "",
  "## Search crawler policy",
  "",
  `- robots.txt response: ${robots.status ?? "not measured"}`,
  `- Critical search crawler tokens blocked by robots.txt: ${criticalBlocked.length ? criticalBlocked.join(", ") : "None reported"}`,
  `- Training-only crawler tokens blocked: ${trainingBlocked.length ? trainingBlocked.join(", ") : "None reported"}`,
  "",
  "This is a robots.txt policy observation. It does not prove that every crawler can pass the site's CDN/WAF or that an answer engine has cited the site.",
  "",
  "## Highest-priority findings",
  "",
  ...(findings.length
    ? findings.map((finding) =>
        `- **P${finding.priority ?? "?"} · ${markdownCell(finding.severity ?? "unrated")} · ${markdownCell(finding.title ?? finding.id)}** (${list(finding.pages).length} page(s)): ${markdownCell(finding.remediation ?? "")}`,
      )
    : ["- No findings were returned by this audit."]),
  "",
  "## Coverage notes",
  "",
  ...(missingSignals.length
    ? missingSignals.map((signal) => `- Not measured: ${markdownCell(signal)}`)
    : ["- No missing signals were reported in the completeness envelope."]),
  ...(pagesFailed.length
    ? pagesFailed.map((page) =>
        `- Page fetch issue: ${markdownCell(page.url)} — ${markdownCell(page.reason ?? page.status ?? "unknown")}`,
      )
    : []),
  "",
  "## How to read this report",
  "",
  "- The GEO score is the CLI's evidence-based technical/readiness assessment. It is not a Google ranking, AI citation share, traffic metric or recommendation guarantee.",
  "- Null or unavailable signals are not zeros. Partial crawl coverage must remain visible.",
  "- Training-crawler policy is separate from search-crawler access. Do not change either policy automatically.",
  "- An llms.txt finding is optional convention-level guidance, not a Google ranking requirement.",
  "- Actual ChatGPT, Gemini, Claude, Perplexity, Google AI Overviews and Copilot citations are not measured by this crawler.",
  "- All public-content changes require factual review against the owner-confirmed business facts and owner approval.",
  "",
].join("\n");

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, report, "utf8");
