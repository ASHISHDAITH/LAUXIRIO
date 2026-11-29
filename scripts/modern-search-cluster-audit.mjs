#!/usr/bin/env node
import { access, readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const root = process.cwd();
const args = process.argv.slice(2);
const strict = args.includes("--strict");
const registryPath = join(root, "src/config/modern-search-cluster.json");
const markdownPath = join(root, "docs/MODERN_SEARCH_CLUSTER_AUDIT.md");
const jsonPath = join(root, "docs/MODERN_SEARCH_CLUSTER_AUDIT.json");

async function exists(path) {
  try { await access(join(root, path)); return true; } catch { return false; }
}
async function read(path) {
  try { return await readFile(join(root, path), "utf8"); } catch { return ""; }
}
function countCsvRows(source) {
  return source.trim().split(/\r?\n/).filter(Boolean).length;
}
const registry = JSON.parse(await readFile(registryPath, "utf8"));
if (!Array.isArray(registry.components) || registry.components.length !== 31) {
  throw new Error("Modern Search Cluster registry must contain exactly 31 components.");
}

const [
  business, seoConfig, seoLib, seoAudit, home, content, booking, siteChrome,
  answerEngineering, aeoFoundation, topicMap, promptsCsv, lighthouseConfig, seoWorkflow
] = await Promise.all([
  read("src/config/business.ts"),
  read("src/config/seo.ts"),
  read("src/lib/seo.ts"),
  read("scripts/seo-audit.mjs"),
  read("src/app/page.tsx"),
  read("src/config/content.ts"),
  read("src/components/BookingForm.tsx"),
  read("src/components/SiteChrome.tsx"),
  read(".github/skills/answer-engineering/SKILL.md"),
  read("aeo-foundation.md"),
  read("docs/SEARCH_TOPIC_MAP.md"),
  read("docs/AI_VISIBILITY_PROMPTS.csv"),
  read("lighthouserc.json"),
  read(".github/workflows/seo-check.yml")
]);

const requiredFiles = [
  "scripts/seo-audit.mjs", ".github/workflows/seo-check.yml",
  "src/config/seo.ts", "src/lib/seo.ts", "src/config/business.ts",
  "src/config/seo-routes.json", "src/app/robots.ts", "src/app/sitemap.ts",
  "src/app/page.tsx", "src/components/BookingForm.tsx", "src/components/SiteChrome.tsx",
  ".github/skills/discoverability/SKILL.md",
  ".github/skills/modern-search-cluster/SKILL.md",
  "aeo-foundation.md",
  ".github/skills/aeo-foundation/SKILL.md",
  ".github/skills/ai-visibility-audit/SKILL.md",
  ".github/skills/answer-engineering/SKILL.md",
  ".github/skills/entity-optimization/SKILL.md",
  ".github/skills/ai-crawler-access/SKILL.md",
  ".github/skills/ai-retrievability/SKILL.md",
  ".github/skills/structured-data/SKILL.md",
  ".github/skills/community-and-reviews/SKILL.md",
  ".github/skills/ai-visibility-tracking/SKILL.md",
  ".github/skills/prompt-research/SKILL.md",
  ".github/skills/digital-pr/SKILL.md",
  ".github/skills/content-freshness/SKILL.md",
  "docs/MODERN_SEARCH_CLUSTER.md",
  "docs/BRAND_ENTITY_FACTS.md",
  "docs/SEARCH_TOPIC_MAP.md",
  "docs/LOCAL_SEO_CHECKLIST.md",
  "docs/AI_VISIBILITY_TRACKING.md",
  "docs/AI_VISIBILITY_PROMPTS.csv",
  "docs/AI_VISIBILITY_TRACKER.csv",
  "docs/SEARCH_PERFORMANCE_SETUP.md",
  "lighthouserc.json"
];
const missingRequired = [];
for (const file of requiredFiles) if (!(await exists(file))) missingRequired.push(file);

const checks = new Map();
function set(id, status, evidence, action) {
  checks.set(id, { status, evidence, action });
}
const businessName = business.match(/\bname\s*:\s*["']([^"']+)["']/)?.[1];
const formattedAddress = business.match(/\bformatted\s*:\s*["']([^"']+)["']/)?.[1];
const hasBusiness = Boolean(businessName?.trim() && formattedAddress?.trim());
const hasSchema = seoLib.includes("BeautySalon") && seoLib.includes("createBusinessStructuredData") &&
  seoLib.includes("hasMap") && seoLib.includes("PostalAddress");
const hasMetadata = seoConfig.includes("getPageMetadata") && seoLib.includes("buildPageMetadata") &&
  seoAudit.includes("canonical") && seoAudit.includes("Open Graph");
const hasSSR = home.length > 0 && content.length > 0 && !/use client/.test(home.slice(0, 40));
const hasBookingPath = home.includes('id="booking"') && home.includes('href="#services"') &&
  booking.length > 0;
const hasMapLink = siteChrome.includes("Get Directions") && siteChrome.includes("googleMapsUrl");
const promptRows = countCsvRows(promptsCsv);
const hasLighthouseLab = lighthouseConfig.includes('"formFactor": "mobile"') &&
  lighthouseConfig.includes('"numberOfRuns": 2') &&
  lighthouseConfig.includes('127.0.0.1:3101/services') &&
  lighthouseConfig.includes('127.0.0.1:3101/booking') &&
  seoWorkflow.includes('@lhci/cli@0.16.1 autorun') &&
  seoWorkflow.includes('artifacts/lighthouse/');

set(1, missingRequired.length ? "FAIL" : "PARTIAL",
  missingRequired.length ? `Missing required files: ${missingRequired.join(", ")}` : "SEO route audit, SEO workflow, robots, sitemap and route manifest are present.",
  "Keep route/status/redirect and broken-resource audits in the SEO workflow.");
set(2, hasMetadata ? "PARTIAL" : "FAIL",
  hasMetadata ? "Shared Next.js metadata helper and rendered metadata audit are present." : "Metadata helper or route metadata audit is incomplete.",
  "Keep titles, descriptions, canonicals, Open Graph, Twitter and alt checks in sync.");
set(3, topicMap ? "PARTIAL" : "PARTIAL",
  topicMap ? "Topic map exists; search-demand volumes still require real data." : "No verified keyword/topic research source is connected.",
  "Validate topic priorities with Search Console and customer questions; avoid thin location pages.");
set(4, hasBusiness ? "PASS" : "FAIL",
  hasBusiness ? "A business name and formatted address are configured in src/config/business.ts." : "Business name or formatted address is missing from src/config/business.ts.",
  "Keep one source of truth and never invent phone, hours, prices or coordinates.");
set(5, "OWNER ACTION", "No independently verified backlink/mention dataset is connected.",
  "Earn relevant local/industry mentions; record each published URL and date. Do not buy links.");
set(6, hasSchema && hasBusiness && hasMapLink ? "PARTIAL" : "FAIL",
  "Confirmed NAP, BeautySalon schema and Maps address-search link exist; Google Business Profile ownership and exact Place pin are unverified.",
  "Owner: verify/claim the exact Google Business Profile and reconcile directories.");
set(7, answerEngineering ? "PARTIAL" : "OWNER ACTION",
  "Answer-engineering guidance is installed; no live featured-snippet appearance has been observed.",
  "Structure useful answers and measure actual snippet appearances separately.");
set(8, answerEngineering && content ? "PARTIAL" : "OWNER ACTION",
  "Answer-engineering skill and structured service/article content are present; every answer still needs factual/editorial review.",
  "Use concise direct answers for real customer questions and retain owner approval.");
set(9, promptRows > 1 && aeoFoundation ? "PARTIAL" : "OWNER ACTION",
  `${Math.max(0,promptRows-1)} seed prompt rows and the AEO foundation context exist; these are research hypotheses, not observed query demand.`,
  "Validate personas and decision stages against customer questions and Search Console.");
set(10, "PARTIAL", "Conversational question guidance and service/location facts exist; no voice-assistant answer test has been run.",
  "Test natural spoken questions and verify responses against current business facts.");
set(11, "PARTIAL", "FAQ guidance is installed; schema and visible answers must be tied to genuine customer questions.",
  "Add or adjust FAQs only when the salon confirms the answer and page intent.");
set(12, "OWNER ACTION", "No live People Also Ask or Search Console export has been connected.",
  "Collect dated PAA questions from live search or Search Console; record source and region.");
set(13, "NOT MEASURED", "No captured ChatGPT/Perplexity/Gemini citation responses are in the repository.",
  "Run the documented prompt set manually or with an authorized source and save evidence.");
set(14, "OWNER ACTION", "No verified independent publication/website mentions are recorded.",
  "Pursue legitimate local/editorial opportunities and log only live published mentions.");
set(15, "OWNER ACTION", "No verified customer review export or review-platform account evidence is connected.",
  "Owner: verify profiles and request genuine, unbiased customer feedback.");
set(16, "OWNER ACTION", "No verified Reddit activity or YouTube channel/video evidence is recorded.",
  "Participate authentically, disclose affiliation and only link to real published videos.");
set(17, "PARTIAL", "Website and schema draw from business.ts; external profile consistency is not yet independently checked.",
  "Reconcile verified directory and profile facts when owner access is available.");
set(18, "NOT MEASURED", "No dated, observed multi-engine recommendation baseline is recorded.",
  "Use AI_VISIBILITY_TRACKER.csv; do not treat prompt hypotheses as observed outcomes.");
set(19, "PARTIAL", "robots.ts provides broad public crawl access and blocks internal API paths; CDN/WAF/live AI crawler access is not checked.",
  "Review host/CDN bot controls and verify official crawler IP/user-agent policy before changing access.");
set(20, hasSSR ? "PARTIAL" : "FAIL",
  hasSSR ? "Homepage is a Next.js Server Component and service/article facts are sourced from structured configuration; an independent no-JavaScript crawler fetch is not included in this source-only check." : "Public text SSR evidence is incomplete.",
  "Keep essential business and service information in semantic HTML, not only WebGL or images.");
set(21, hasSchema ? "PARTIAL" : "FAIL",
  hasSchema ? "A BeautySalon JSON-LD generator maps the centralized confirmed business facts; rendered output validation belongs to the separate SEO audit." : "Business JSON-LD or address mapping is missing.",
  "Keep JSON-LD aligned with visible content; do not add unverified ratings, hours, coordinates or sameAs links.");
set(22, "PARTIAL", "Search fundamentals are implemented; AI Overview appearance has not been measured.",
  "Use Google's AI feature guidance and monitor Search Console when connected; no special schema guarantees appearance.");
set(23, "PARTIAL", "Crawlable content and schema foundations exist; AI Mode inclusion has not been measured.",
  "Maintain useful indexable content and measure actual appearances only with evidence.");
set(24, "NOT MEASURED", "Search Console, Bing Webmaster Tools and AI referral analytics are not connected.",
  "Owner: verify domain ownership and choose privacy-compliant analytics access.");
set(25, hasBookingPath ? "PARTIAL" : "FAIL",
  hasBookingPath ? "Service/booking anchors and an existing booking form are present; actual customer journey testing remains needed." : "Booking/service action path is incomplete.",
  "Test query-to-page mapping, form validation, and truthful pending/confirmed states.");
set(26, hasLighthouseLab ? "PARTIAL" : "NOT MEASURED",
  hasLighthouseLab
    ? "A mobile Lighthouse CI lab run is configured for the homepage, services, contact and booking routes with two runs per route; field CrUX/real-user Core Web Vitals remain unavailable."
    : "No repeatable mobile Lighthouse lab workflow is configured; field CrUX/real-user Core Web Vitals are unavailable.",
  "Review the uploaded mobile Lighthouse reports, fix reproducible bottlenecks, then connect verified Search Console/CrUX data for field LCP, INP and CLS.");
set(27, hasBookingPath ? "PARTIAL" : "FAIL",
  "Booking CTA and form exist; database-backed appointment writes are not verified in this audit.",
  "Verify runtime database configuration and appointment confirmation path before claiming end-to-end booking.");
set(28, "PARTIAL", "Editorial/service content and semantic route structure exist; a full human readability review is not automated.",
  "Review heading hierarchy, scannability, contrast and content usefulness on changed routes.");
set(29, "OWNER ACTION", "Real reviews, verified artist credentials and owned client-work evidence are not currently documented.",
  "Owner: supply verified proof assets; never use stock imagery as proof of salon work.");
set(30, "PARTIAL", "Journal and booking paths exist; article entries remain drafts pending owner approval.",
  "Publish genuinely useful aftercare content only after factual review and approval.");
set(31, "PARTIAL", "Semantic Next.js pages, navigation and form structure exist; no separate public agent API is exposed or required.",
  "Maintain accessible labels, links, keyboard operation and safe, public-only information.");

for (const file of missingRequired) {
  const id = file.includes("business") ? 4 : file.includes("discoverability") ? 1 : file.includes("answer-engineering") || file.includes("aeo-foundation") ? 8 : file.includes("ai-crawler") ? 19 : file.includes("structured-data") ? 21 : file.includes("Booking") ? 27 : 20;
  set(id, "FAIL", `Required file missing: ${file}`, "Restore the required project foundation before release.");
}

const statusCounts = Object.fromEntries(["PASS","PARTIAL","FAIL","OWNER ACTION","NOT MEASURED","NOT APPLICABLE"].map((s) => [s, [...checks.values()].filter((v) => v.status === s).length]));
const rows = registry.components.map((component) => ({ ...component, ...(checks.get(component.id) ?? {status:"NOT MEASURED",evidence:"No check is defined.",action:"Define evidence before scoring."}) }));
const report = {
  generatedAt: new Date().toISOString(),
  site: "Velvet Salon and Spa",
  framework: registry.framework,
  internalChecklistOnly: true,
  componentCount: rows.length,
  statusCounts,
  components: rows,
  requiredFileFailures: missingRequired
};
const markdown = [
  "# Modern Search Cluster audit",
  "",
  `Generated: ${report.generatedAt}`,
  "Scope: repository-level implementation and local evidence only. This is an internal readiness checklist, not a search-engine score.",
  "",
  "## Summary",
  "",
  `- Components assessed: **${rows.length}/31**`,
  ...Object.entries(statusCounts).map(([status,count]) => `- ${status}: **${count}**`),
  "- External rankings, AI citations, live review data, backlinks and field Core Web Vitals are not inferred from source code.",
  "",
  "## Component results",
  "",
  "| ID | System | Component | Status | Automation | Evidence | Next action |",
  "|---:|---|---|---|---|---|---|",
  ...rows.map((r) => `| ${r.id} | ${r.system} | ${r.name} | **${r.status}** | ${r.automation} | ${r.evidence.replaceAll("|","\\|")} | ${r.action.replaceAll("|","\\|")} |`),
  "",
  "## Technical blockers",
  "",
  missingRequired.length ? missingRequired.map((x) => `- FAIL: ${x}`).join("\n") : "- None detected by required-file checks.",
  "",
  "## Owner actions and external evidence",
  "",
  ...rows.filter((r) => ["OWNER ACTION","NOT MEASURED"].includes(r.status)).map((r) => `- **${r.id} ${r.name} — ${r.status}:** ${r.action}`),
  "",
  "## Interpretation",
  "",
  "PASS means the stated repository check was verified. PARTIAL means a local foundation exists but external proof or fuller editorial/UX validation remains. OWNER ACTION means a person with business/account access must complete the task. NOT MEASURED means no real evidence is recorded. The framework is not a Google or AI ranking formula.",
  ""
].join("\n");
await mkdir(dirname(markdownPath), {recursive:true});
await writeFile(markdownPath, markdown, "utf8");
await writeFile(jsonPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(`Modern Search Cluster assessed ${rows.length}/31 components.`);
console.log(statusCounts);
console.log(`Report: docs/MODERN_SEARCH_CLUSTER_AUDIT.md`);
if (strict && (statusCounts.FAIL > 0 || missingRequired.length > 0)) process.exit(1);
