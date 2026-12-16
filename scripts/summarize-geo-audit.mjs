#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

function list(values) {
  return Array.isArray(values) ? values : [];
}

function markdownCell(value) {
  return String(value ?? "").replaceAll("|", "\\|").replace(/\s+/g, " ").trim();
}

function readOptionalJson(path) {
  if (!path) return Promise.resolve(null);
  return readFile(path, "utf8").then((text) => JSON.parse(text)).catch(() => null);
}

export function buildDailyReport({ audit, llms, validation }) {
  if (!audit || typeof audit !== "object") {
    return [
      "# Daily search visibility report",
      "",
      "The live GEO audit did not produce a readable JSON envelope.",
      "",
      "Check the failed GitHub Actions step and uploaded logs. No score is reported.",
      "",
    ].join("\n");
  }

  const scores = audit.scores ?? {};
  const categories = scores.categories ?? {};
  const crawl = audit.crawl ?? {};
  const evidence = audit.evidence ?? {};
  const robots = crawl.robots ?? {};
  const crawlerSignal = audit.signals?.find((signal) => signal.id === "technical.crawler_access");
  const criticalBlocked = list(crawlerSignal?.detail?.blocked_critical);
  const trainingBlocked = list(crawlerSignal?.detail?.blocked_training_only);
  const findings = list(audit.findings).slice(0, 10);
  const pagesFailed = list(evidence.pages_failed);
  const categoryRows = Object.entries(categories).map(
    ([name, value]) => `| ${markdownCell(name)} | ${markdownCell(value)} / 100 |`,
  );
  const missingSignals = list(audit.completeness?.missing);
  const observedAt = audit.observed_at ?? "Not recorded";
  const scoreText =
    typeof scores.composite === "number"
      ? `${scores.composite}/100 (${scores.tier ?? "tier not supplied"})`
      : "Not produced";

  const llmsResult = llms?.llmstxt?.llms_txt;
  const llmsStatus =
    typeof llmsResult?.status === "number" ? `HTTP ${llmsResult.status}` : "Not measured";
  const llmsPresence =
    typeof llmsResult?.present === "boolean"
      ? llmsResult.present ? "present" : "missing"
      : "not measured";

  const schema = validation?.schema;
  const schemaVerdict = schema?.verdict ?? "Not measured";
  const schemaTypes = list(schema?.types);
  const schemaErrors = list(schema?.parse_errors);
  const sitemapUrls = list(robots.sitemaps);

  return [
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
    "## Sitemap and crawler policy",
    "",
    `- robots.txt response: ${robots.status ?? "not measured"}`,
    `- Sitemap URLs advertised: ${sitemapUrls.length ? sitemapUrls.join(", ") : "None reported"}`,
    `- Critical search crawler tokens blocked by robots.txt: ${criticalBlocked.length ? criticalBlocked.join(", ") : "None reported"}`,
    `- Training-only crawler tokens blocked: ${trainingBlocked.length ? trainingBlocked.join(", ") : "None reported"}`,
    "",
    "This is a robots.txt policy observation. It does not prove that every crawler can pass the site's CDN/WAF or that an answer engine has cited the site.",
    "",
    "## AEO context file",
    "",
    `- /llms.txt: ${llmsPresence} (${llmsStatus})`,
    `- llms.txt check error: ${llmsResult?.error ?? "None reported"}`,
    "",
    "llms.txt is an optional convention for concise context. Its presence does not guarantee indexing, ranking or AI citations.",
    "",
    "## Structured data validation",
    "",
    `- Schema validator verdict: ${schemaVerdict}`,
    `- Recognised schema types: ${schemaTypes.length ? schemaTypes.join(", ") : "None reported"}`,
    `- JSON-LD parse errors: ${schemaErrors.length}`,
    ...(schemaErrors.length ? schemaErrors.map((error) => `- Parse error: ${markdownCell(error)}`) : []),
    "",
    "A passing JSON-LD parse is not the same as eligibility for a particular rich result. Check required/recommended properties against the relevant Schema.org and search-feature documentation.",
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
    "- A partial crawl remains partial. Null or unavailable signals are not zeros.",
    "- Training-crawler policy is separate from search-crawler access. Do not change either policy automatically.",
    "- Actual ChatGPT, Gemini, Claude, Perplexity, Google AI Overviews and Copilot citations are not measured by this crawler.",
    "- All public-content changes require factual review against owner-confirmed business facts and owner approval.",
    "",
  ].join("\n");
}

async function main() {
  const inputPath = resolve(process.argv[2] ?? "reports/search-visibility/geo-audit.json");
  const outputPath = resolve(process.argv[3] ?? "reports/search-visibility/DAILY-REPORT.md");
  const llmsPath = process.argv[4] ? resolve(process.argv[4]) : null;
  const validationPath = process.argv[5] ? resolve(process.argv[5]) : null;

  const [audit, llms, validation] = await Promise.all([
    readOptionalJson(inputPath),
    readOptionalJson(llmsPath),
    readOptionalJson(validationPath),
  ]);

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, buildDailyReport({ audit, llms, validation }), "utf8");
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main();
}
