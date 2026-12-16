// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const script = resolve("scripts/summarize-geo-audit.mjs");

describe("daily GEO audit report", () => {
  it("reports llms.txt status and schema validation next to the GEO score", () => {
    const directory = mkdtempSync(join(tmpdir(), "lauxirio-geo-report-"));
    try {
      const auditPath = join(directory, "audit.json");
      const llmsPath = join(directory, "llms.json");
      const schemaPath = join(directory, "schema.json");
      const outputPath = join(directory, "report.md");

      writeFileSync(auditPath, JSON.stringify({
        observed_at: "2026-12-17T00:00:00Z",
        scores: { composite: 59, tier: "fair", categories: { technical: 94, schema: 45 } },
        crawl: { start_url: "https://velvet-salon-spa.noa660219.workers.dev", pages_ok: 4, pages_crawled: 4, robots: { status: 200, sitemaps: [] } },
        evidence: { stamp: "CURRENT", pages_ok: 4, pages_failed: [] },
        completeness: { missing: ["citability.render_parity"] },
        signals: [{ id: "technical.crawler_access", detail: { blocked_critical: [], blocked_training_only: [] } }],
        findings: [],
      }));
      writeFileSync(llmsPath, JSON.stringify({ llmstxt: { llms_txt: { status: 200, present: true, error: null } } }));
      writeFileSync(schemaPath, JSON.stringify({ schema: { verdict: "valid", types: ["Organization", "BeautySalon", "WebSite"], parse_errors: [] } }));

      execFileSync(process.execPath, [script, auditPath, outputPath, llmsPath, schemaPath]);
      const report = readFileSync(outputPath, "utf8");

      expect(report).toContain("GEO readiness: 59/100 (fair)");
      expect(report).toContain("/llms.txt: present (HTTP 200)");
      expect(report).toContain("Schema validator verdict: valid");
      expect(report).toContain("Recognised schema types: Organization, BeautySalon, WebSite");
      expect(report).toContain("Sitemap URLs advertised: None reported");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("reports unavailable evidence without converting it to zero", () => {
    const directory = mkdtempSync(join(tmpdir(), "lauxirio-geo-report-"));
    try {
      const auditPath = join(directory, "audit.json");
      const outputPath = join(directory, "report.md");
      writeFileSync(auditPath, JSON.stringify({
        observed_at: "2026-12-17T00:00:00Z",
        scores: { categories: {} },
        crawl: { robots: {} },
        evidence: { pages_failed: [] },
        completeness: { missing: ["platform.hreflang"] },
        signals: [],
        findings: [],
      }));
      execFileSync(process.execPath, [script, auditPath, outputPath]);
      const report = readFileSync(outputPath, "utf8");
      expect(report).toContain("/llms.txt: not measured (Not measured)");
      expect(report).toContain("Schema validator verdict: Not measured");
      expect(report).toContain("Not measured: platform.hreflang");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
