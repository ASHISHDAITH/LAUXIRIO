#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = process.cwd();
const args = process.argv.slice(2);
const strict = args.includes("--strict");

function option(name) {
  const index = args.indexOf(name);
  return index < 0 ? undefined : args[index + 1];
}

function normalizeOrigin(value, label) {
  if (!value) return undefined;
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${label} must be an absolute HTTP(S) origin.`);
  }
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    (url.pathname !== "/" && url.pathname !== "") ||
    url.search ||
    url.hash
  ) {
    throw new Error(`${label} must contain only an HTTP(S) origin.`);
  }
  return url.origin;
}

function decodeEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#x2f;/gi, "/")
    .replace(/\s+/g, " ")
    .trim();
}

function attributes(tag) {
  const result = {};
  const pattern = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
  for (const match of tag.matchAll(pattern)) {
    result[match[1].toLowerCase()] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? "");
  }
  return result;
}

function parsePage(html) {
  const metaTags = [...html.matchAll(/<meta\b[^>]*>/gi)].map((match) => attributes(match[0]));
  const linkTags = [...html.matchAll(/<link\b[^>]*>/gi)].map((match) => attributes(match[0]));
  const imageTags = [...html.matchAll(/<img\b[^>]*>/gi)].map((match) => attributes(match[0]));
  const getMeta = (key) =>
    metaTags.find((meta) => meta.name?.toLowerCase() === key || meta.property?.toLowerCase() === key)
      ?.content;
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);

  return {
    title: titleMatch ? decodeEntities(titleMatch[1].replace(/<[^>]*>/g, "")) : undefined,
    description: getMeta("description"),
    robots: getMeta("robots") ?? "",
    canonicals: linkTags
      .filter((link) => link.rel?.toLowerCase() === "canonical")
      .map((link) => link.href),
    ogTitle: getMeta("og:title"),
    ogDescription: getMeta("og:description"),
    ogUrl: getMeta("og:url"),
    ogImage: getMeta("og:image"),
    twitterCard: getMeta("twitter:card"),
    twitterTitle: getMeta("twitter:title"),
    twitterDescription: getMeta("twitter:description"),
    twitterImage: getMeta("twitter:image"),
    h1Count: (html.match(/<h1(?:\s|>)/gi) ?? []).length,
    imageTags,
  };
}

function addFinding(collection, message, route) {
  collection.push(route ? `${route}: ${message}` : message);
}

function normalizeAbsoluteUrl(value) {
  try {
    return new URL(value).toString();
  } catch {
    return value;
  }
}

function parseBusinessConfig(source) {
  const literal = (key) => {
    const match = source.match(new RegExp(`\\b${key}\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`));
    if (!match) throw new Error(`Could not read the literal ${key} from src/config/business.ts.`);
    return JSON.parse(`"${match[1]}"`);
  };

  const openingBlock = source.match(/openingHoursSpecification:\s*{([\s\S]*?)\n\s*},\s*\n\s*address:/)?.[1];
  if (!openingBlock) throw new Error("Could not read openingHoursSpecification from src/config/business.ts.");
  const daysBlock = openingBlock.match(/dayOfWeek:\s*\[([\s\S]*?)\]/)?.[1] ?? "";
  const dayOfWeek = [...daysBlock.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
  const opens = openingBlock.match(/\bopens:\s*"([^"]+)"/)?.[1];
  const closes = openingBlock.match(/\bcloses:\s*"([^"]+)"/)?.[1];
  if (!dayOfWeek.length || !opens || !closes) {
    throw new Error("Business opening hours in src/config/business.ts are incomplete.");
  }

  return {
    name: literal("name"),
    formattedAddress: literal("formatted"),
    streetAddress: literal("streetAddress"),
    locality: literal("addressLocality"),
    region: literal("addressRegion"),
    postalCode: literal("postalCode"),
    country: literal("addressCountry"),
    mapsUrl: literal("googleMapsUrl"),
    openingHours: { dayOfWeek, opens, closes },
  };
}

function collectJsonLdNodes(value, output = []) {
  if (Array.isArray(value)) {
    for (const item of value) collectJsonLdNodes(item, output);
  } else if (value && typeof value === "object") {
    output.push(value);
    for (const child of Object.values(value)) collectJsonLdNodes(child, output);
  }
  return output;
}

function extractJsonLd(html, route, errors) {
  const blocks = [...html.matchAll(
    /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  )];
  if (!blocks.length) {
    addFinding(errors, "server-rendered JSON-LD is missing.", route);
    return [];
  }
  const parsed = [];
  for (const [index, match] of blocks.entries()) {
    try {
      parsed.push(JSON.parse(match[1]));
    } catch (error) {
      addFinding(errors, `JSON-LD block ${index + 1} is invalid: ${error.message}`, route);
    }
  }
  return parsed.flatMap((block) => collectJsonLdNodes(block));
}

function checkBusinessSchema(nodes, business, origin, errors) {
  const salon = nodes.find((node) => {
    const types = [].concat(node["@type"] ?? []);
    return types.includes("BeautySalon");
  });
  if (!salon) {
    addFinding(errors, "BeautySalon structured data is missing.");
    return;
  }

  const salonTypes = [].concat(salon["@type"] ?? []);
  for (const type of ["Organization", "LocalBusiness", "BeautySalon"]) {
    if (!salonTypes.includes(type)) {
      addFinding(errors, `Business entity is missing the ${type} type.`);
    }
  }
  if (salon.name !== business.name) addFinding(errors, "BeautySalon name differs from business.ts.");
  if (salon.hasMap !== business.mapsUrl) addFinding(errors, "BeautySalon Maps URL differs from business.ts.");
  const address = salon.address ?? {};
  const addressFields = [
    ["streetAddress", business.streetAddress],
    ["addressLocality", business.locality],
    ["addressRegion", business.region],
    ["postalCode", business.postalCode],
    ["addressCountry", business.country],
  ];
  for (const [field, expected] of addressFields) {
    if (address[field] !== expected) {
      addFinding(errors, `BeautySalon address.${field} differs from business.ts.`);
    }
  }

  if (origin) {
    const expectedUrl = new URL("/", origin).toString();
    if (salon.url !== expectedUrl) addFinding(errors, "BeautySalon URL does not match the configured site origin.");
    const expectedBusinessId = new URL("/#business", origin).toString();
    if (salon["@id"] !== expectedBusinessId) {
      addFinding(errors, "BeautySalon @id must be the stable homepage business entity.");
    }
    const site = nodes.find((node) => [].concat(node["@type"] ?? []).includes("WebSite"));
    if (!site || site.url !== expectedUrl) {
      addFinding(errors, "WebSite structured data is missing or has the wrong URL.");
    } else if (site.publisher?.["@id"] !== expectedBusinessId) {
      addFinding(errors, "WebSite publisher must reference the same verified business entity.");
    }
  } else if (salon.url !== undefined) {
    addFinding(errors, "Business URL is present even though no site origin is configured.");
  }

  const expectedOpeningHours = business.openingHours;
  const specifications = Array.isArray(salon.openingHoursSpecification)
    ? salon.openingHoursSpecification
    : salon.openingHoursSpecification
      ? [salon.openingHoursSpecification]
      : [];
  if (specifications.length !== 1) {
    addFinding(errors, "BeautySalon openingHoursSpecification must contain one verified weekly schedule.");
  } else {
    const specification = specifications[0];
    const actualDays = Array.isArray(specification.dayOfWeek)
      ? specification.dayOfWeek
      : [specification.dayOfWeek].filter(Boolean);
    const expectedDays = expectedOpeningHours.dayOfWeek.map((day) => `https://schema.org/${day}`);
    if (specification["@type"] !== "OpeningHoursSpecification") {
      addFinding(errors, "BeautySalon opening hours must use OpeningHoursSpecification.");
    }
    if (JSON.stringify(actualDays) !== JSON.stringify(expectedDays)) {
      addFinding(errors, "BeautySalon opening days differ from business.ts.");
    }
    if (specification.opens !== expectedOpeningHours.opens || specification.closes !== expectedOpeningHours.closes) {
      addFinding(errors, "BeautySalon opening times differ from business.ts.");
    }
  }

  for (const key of ["aggregateRating", "review", "telephone", "openingHours", "geo", "sameAs"]) {
    if (salon[key] !== undefined) {
      addFinding(errors, `BeautySalon contains unsupported or unverified property "${key}".`);
    }
  }
}

function checkHomepageFaqSchema(nodes, errors) {
  const faq = nodes.find((node) => [].concat(node["@type"] ?? []).includes("FAQPage"));
  if (!faq) {
    addFinding(errors, "Homepage FAQPage structured data is missing.");
    return;
  }
  const questions = Array.isArray(faq.mainEntity) ? faq.mainEntity : [];
  if (questions.length < 4) {
    addFinding(errors, "Homepage FAQPage must include the visible core visitor questions.");
  }
  for (const question of questions) {
    if (
      ![].concat(question["@type"] ?? []).includes("Question") ||
      typeof question.name !== "string" ||
      typeof question.acceptedAnswer?.text !== "string"
    ) {
      addFinding(errors, "Homepage FAQPage contains an incomplete Question/Answer pair.");
      break;
    }
  }
}

function linkTargets(html, currentPath, baseUrl) {
  const anchors = [...html.matchAll(/<a\b[^>]*>/gi)].map((match) => attributes(match[0]));
  const targets = [];
  for (const anchor of anchors) {
    if (!anchor.href) continue;
    let url;
    try {
      url = new URL(anchor.href, new URL(currentPath, baseUrl));
    } catch {
      continue;
    }
    if (url.origin !== baseUrl.origin) continue;
    targets.push({ path: url.pathname.replace(/\/+$/, "") || "/", hash: url.hash.slice(1) });
  }
  return targets;
}

function hasFragment(html, fragment) {
  const escaped = fragment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b(?:id|name)\\s*=\\s*(?:"${escaped}"|'${escaped}'|${escaped}(?:\\s|>))`, "i").test(html);
}

function localImagePath(src, baseUrl) {
  if (!src) return undefined;
  let url;
  try {
    url = new URL(src, baseUrl);
  } catch {
    return undefined;
  }
  if (url.origin !== baseUrl.origin) return undefined;

  if (url.pathname === "/_next/image") {
    const original = url.searchParams.get("url");
    if (!original?.startsWith("/")) return undefined;
    return original;
  }
  return url.pathname.startsWith("/media/") ? url.pathname : undefined;
}

function buildUpstreamReport(skillDirectory, htmlFiles, origin) {
  const metaScript = join(skillDirectory, "scripts", "audit-meta.mjs");
  const jsonLdScript = join(skillDirectory, "scripts", "extract-jsonld.mjs");
  const metaArgs = [metaScript, ...htmlFiles, "--json"];
  if (origin) metaArgs.push("--base", origin);
  const metaResult = spawnSync(process.execPath, metaArgs, { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
  const jsonLdResult = spawnSync(
    process.execPath,
    [jsonLdScript, ...htmlFiles, "--json"],
    { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 },
  );
  if (metaResult.error) throw metaResult.error;
  if (jsonLdResult.error) throw jsonLdResult.error;
  if (!metaResult.stdout || !jsonLdResult.stdout) {
    throw new Error("An upstream discoverability audit script returned no JSON output.");
  }
  return {
    metadata: JSON.parse(metaResult.stdout),
    structuredData: JSON.parse(jsonLdResult.stdout),
  };
}

function collectUpstreamFindings(result, pageRecords, origin, errors, notices, recommendations) {
  for (const [index, entry] of result.metadata.entries()) {
    const route = pageRecords[index]?.path ?? entry.target;
    const noindex = /noindex/i.test(pageRecords[index]?.metadata.robots ?? "");
    for (const finding of entry.findings ?? []) {
      const message = finding.msg;
      if (/title is \d+ chars|meta description is \d+ chars/.test(message)) {
        addFinding(recommendations, message, route);
      } else if (/no <link rel="canonical">/.test(message) && (noindex || !origin)) {
        continue;
      } else if (
        !origin &&
        (/no og:image|no og:url|relative \(".*"\)/.test(message))
      ) {
        continue;
      } else if (/noindex AND declares a canonical/.test(message)) {
        addFinding(errors, message, route);
      } else if (/noindex:/.test(message)) {
        continue;
      } else if (finding.level === "error") {
        addFinding(errors, message, route);
      } else if (finding.level === "warn") {
        addFinding(recommendations, message, route);
      }
    }
  }

  const jsonLdPages = result.structuredData.pages ?? [];
  for (const [index, entry] of jsonLdPages.entries()) {
    const route = pageRecords[index]?.path ?? entry.target;
    for (const finding of entry.findings ?? []) {
      if (
        !origin &&
        /Organization missing|WebSite missing|potentialAction/.test(finding.msg)
      ) {
        continue;
      } else if (finding.level === "error") {
        addFinding(errors, finding.msg, route);
      } else if (finding.level === "warn") {
        addFinding(recommendations, finding.msg, route);
      }
    }
  }
}

function unique(values) {
  return [...new Set(values)];
}

function countLabel(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

async function main() {
  const baseUrl = new URL(option("--base-url") ?? process.env.SEO_AUDIT_BASE_URL ?? "http://127.0.0.1:3100");
  if (!["http:", "https:"].includes(baseUrl.protocol)) {
    throw new Error("SEO audit base URL must use HTTP or HTTPS.");
  }
  const origin = normalizeOrigin(
    option("--origin") ?? process.env.NEXT_PUBLIC_SITE_URL,
    "SEO audit origin",
  );
  const originIsTest = Boolean(origin) && process.env.SEO_AUDIT_TEST_ORIGIN === origin;
  const manifestPath = join(root, "src", "config", "seo-routes.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  const routeDefinitions = manifest.routes;
  if (!Array.isArray(routeDefinitions) || !routeDefinitions.length) {
    throw new Error("src/config/seo-routes.json must define the public route inventory.");
  }
  const routePaths = routeDefinitions.map((route) => route.path);
  if (new Set(routePaths).size !== routePaths.length || routePaths.some((path) => typeof path !== "string")) {
    throw new Error("The shared public route inventory contains missing or duplicate paths.");
  }
  const business = parseBusinessConfig(await readFile(join(root, "src", "config", "business.ts"), "utf8"));
  const errors = [];
  const warnings = [];
  const notices = [];
  const recommendations = [];
  const pages = new Map();
  const baseOrigin = baseUrl.origin;

  async function fetchPage(path) {
    const url = new URL(path, baseUrl);
    let response;
    try {
      response = await fetch(url);
    } catch (error) {
      addFinding(errors, `Could not fetch ${url}: ${error.message}`, path);
      return undefined;
    }
    if (!response.ok) {
      addFinding(errors, `HTTP ${response.status} for ${url}`, path);
      return undefined;
    }
    if (new URL(response.url).origin !== baseOrigin) {
      addFinding(errors, `Route redirected outside the local audit origin: ${response.url}`, path);
      return undefined;
    }
    const html = await response.text();
    const metadata = parsePage(html);
    const record = { path, url: response.url, html, metadata };
    pages.set(path, record);
    return record;
  }

  const staticRecords = [];
  for (const path of routePaths) {
    const record = await fetchPage(path);
    if (record) staticRecords.push(record);
  }

  const journalListing = pages.get("/journal");
  const articlePaths = journalListing
    ? unique(
        linkTargets(journalListing.html, "/journal", baseUrl)
          .map((target) => target.path)
          .filter((path) => /^\/journal\/[^/]+$/.test(path)),
      )
    : [];
  const articleRecords = [];
  for (const path of articlePaths) {
    const record = await fetchPage(path);
    if (record) articleRecords.push(record);
  }

  const pageRecords = [...staticRecords, ...articleRecords];

  const titleOwners = new Map();
  const descriptionOwners = new Map();
  const expectedStatic = new Map(routeDefinitions.map((route) => [route.path, route.indexable]));
  for (const record of pageRecords) {
    const { path, html, metadata } = record;
    const shouldIndex = expectedStatic.has(path) ? expectedStatic.get(path) : !/noindex/i.test(metadata.robots);
    const noindex = /noindex/i.test(metadata.robots);

    if (!metadata.title) addFinding(errors, "Page title is missing.", path);
    else {
      const key = metadata.title.toLowerCase();
      if (titleOwners.has(key)) {
        addFinding(errors, `Duplicate title also used by ${titleOwners.get(key)}.`, path);
      } else titleOwners.set(key, path);
    }

    if (!metadata.description) addFinding(errors, "Meta description is missing.", path);
    else {
      const key = metadata.description.toLowerCase();
      if (descriptionOwners.has(key)) {
        addFinding(errors, `Duplicate description also used by ${descriptionOwners.get(key)}.`, path);
      } else descriptionOwners.set(key, path);
    }

    if (metadata.h1Count !== 1) {
      addFinding(errors, `Expected exactly one primary H1; found ${metadata.h1Count}.`, path);
    }
    const missingAlt = metadata.imageTags.filter((image) => image.alt === undefined).length;
    if (missingAlt) addFinding(errors, `${missingAlt} image(s) are missing an alt attribute.`, path);

    if (shouldIndex && noindex) addFinding(errors, "An indexable public route is marked noindex.", path);
    if (!shouldIndex && !noindex) addFinding(errors, "A private or draft route must remain noindex.", path);

    if (metadata.canonicals.length > 1) addFinding(errors, "Multiple canonical links are present.", path);
    if (shouldIndex && origin) {
      const expected = new URL(path, `${origin}/`).toString();
      if (normalizeAbsoluteUrl(metadata.canonicals[0] ?? "") !== expected) {
        addFinding(errors, `Canonical URL must be ${expected}.`, path);
      }
    } else if (!shouldIndex && metadata.canonicals.length) {
      addFinding(errors, "A noindex route also declares a canonical URL.", path);
    }

    if (!metadata.ogTitle || !metadata.ogDescription) {
      addFinding(errors, "Open Graph title or description is missing.", path);
    }
    if (!metadata.twitterCard || !metadata.twitterTitle || !metadata.twitterDescription) {
      addFinding(errors, "Twitter card title, description, or card type is missing.", path);
    }
    if (origin) {
      const expectedUrl = new URL(path, `${origin}/`).toString();
      const expectedImage = new URL("/og-image.png", `${origin}/`).toString();
      if (normalizeAbsoluteUrl(metadata.ogUrl ?? "") !== expectedUrl) {
        addFinding(errors, `Open Graph URL must be ${expectedUrl}.`, path);
      }
      if (metadata.ogImage !== expectedImage) addFinding(errors, `Open Graph image must be ${expectedImage}.`, path);
      if (metadata.twitterImage !== expectedImage) addFinding(errors, `Twitter image must be ${expectedImage}.`, path);
    }

    if (shouldIndex && metadata.robots && /noindex/i.test(metadata.robots)) {
      addFinding(errors, "Robots metadata conflicts with the route's indexable policy.", path);
    }

    for (const image of metadata.imageTags) {
      const sourcePath = localImagePath(image.src, baseUrl);
      if (!sourcePath) continue;
      try {
        const response = await fetch(new URL(sourcePath, baseUrl));
        if (!response.ok) addFinding(errors, `Local image returned HTTP ${response.status}: ${sourcePath}`, path);
      } catch (error) {
        addFinding(errors, `Could not fetch local image ${sourcePath}: ${error.message}`, path);
      }
    }

    for (const target of linkTargets(html, path, baseUrl)) {
      const targetRecord = pages.get(target.path) ?? (await fetchPage(target.path));
      if (!targetRecord) continue;
      if (target.hash && !hasFragment(targetRecord.html, decodeURIComponent(target.hash))) {
        addFinding(errors, `Internal link fragment #${target.hash} does not exist on ${target.path}.`, path);
      }
      if (target.path.startsWith("/api/")) {
        addFinding(errors, `Public page links to an internal API route: ${target.path}.`, path);
      }
    }
  }

  const rootRecord = pages.get("/");
  if (rootRecord) {
    const schemaNodes = extractJsonLd(rootRecord.html, "/", errors);
    checkBusinessSchema(schemaNodes, business, origin, errors);
    checkHomepageFaqSchema(schemaNodes, errors);
  }

  const sitemapResponse = await fetch(new URL("/sitemap.xml", baseUrl));
  if (!sitemapResponse.ok) {
    addFinding(errors, `Sitemap returned HTTP ${sitemapResponse.status}.`);
  } else {
    const sitemapXml = await sitemapResponse.text();
    const sitemapUrls = [...sitemapXml.matchAll(/<loc>([\s\S]*?)<\/loc>/gi)]
      .map((match) => decodeEntities(match[1]))
      .map((value) => {
        try {
          return new URL(value);
        } catch {
          addFinding(errors, `Sitemap contains an invalid URL: ${value}`);
          return undefined;
        }
      })
      .filter(Boolean);
    const paths = sitemapUrls.map((url) => url.pathname.replace(/\/+$/, "") || "/");
    if (new Set(sitemapUrls.map((url) => url.href)).size !== sitemapUrls.length) {
      addFinding(errors, "Sitemap contains duplicate URLs.");
    }
    if (!origin) {
      if (sitemapUrls.length) addFinding(errors, "Sitemap must be empty when no site origin is configured.");
    } else {
      const expectedPaths = routeDefinitions.filter((route) => route.indexable).map((route) => route.path);
      for (const record of articleRecords) {
        if (!/noindex/i.test(record.metadata.robots)) expectedPaths.push(record.path);
      }
      const expectedUrls = new Set(expectedPaths.map((path) => new URL(path, `${origin}/`).toString()));
      const actualUrls = new Set(sitemapUrls.map((url) => url.toString()));
      for (const expected of expectedUrls) {
        if (!actualUrls.has(expected)) addFinding(errors, `Sitemap is missing indexable route ${expected}.`);
      }
      for (const url of sitemapUrls) {
        if (url.origin !== origin) addFinding(errors, `Sitemap URL uses an unexpected host: ${url.href}`);
        if (!expectedUrls.has(url.toString())) addFinding(errors, `Sitemap contains a non-indexable or unknown route: ${url.href}`);
        if (url.pathname.startsWith("/api/")) {
          addFinding(errors, `Sitemap contains a private route: ${url.pathname}`);
        }
      }
      if (paths.length !== expectedUrls.size) addFinding(errors, "Sitemap route count differs from the indexable route inventory.");
    }
  }

  const robotsResponse = await fetch(new URL("/robots.txt", baseUrl));
  if (!robotsResponse.ok) {
    addFinding(errors, `robots.txt returned HTTP ${robotsResponse.status}.`);
  } else {
    const robotsText = await robotsResponse.text();
    if (!/User-agent:\s*\*/i.test(robotsText) || !/Allow:\s*\/\s*(?:\r?\n|$)/i.test(robotsText)) {
      addFinding(errors, "robots.txt must allow sitewide crawling for the wildcard user agent.");
    }
    if (!/Disallow:\s*\/api\/?/i.test(robotsText)) {
      addFinding(errors, "robots.txt must exclude internal API routes.");
    }
    const sitemapDirective = robotsText.match(/^Sitemap:\s*(\S+)/im)?.[1];
    if (origin) {
      const expected = new URL("/sitemap.xml", origin).toString();
      if (sitemapDirective !== expected) addFinding(errors, `robots.txt Sitemap directive must be ${expected}.`);
    } else if (sitemapDirective) {
      addFinding(errors, "robots.txt must not advertise a sitemap without a configured origin.");
    }
  }

  const imageResponse = await fetch(new URL("/og-image.png", baseUrl));
  if (!imageResponse.ok) {
    addFinding(errors, `Generated social image returned HTTP ${imageResponse.status}.`);
  } else if (!imageResponse.headers.get("content-type")?.includes("image/png")) {
    addFinding(errors, "Generated social image is not served as image/png.");
  }

  if (originIsTest) {
    addFinding(
      notices,
      "The configured origin is a loopback test origin; absolute URLs and sitemap output do not establish the production domain.",
    );
  } else if (!origin) {
    addFinding(
      notices,
      "NEXT_PUBLIC_SITE_URL is not configured; absolute canonicals, social URLs, business URLs and sitemap entries are omitted.",
    );
  }

  const tempDirectory = await mkdtemp(join(tmpdir(), "velvet-seo-audit-"));
  try {
    const htmlFiles = [];
    for (const [index, record] of pageRecords.entries()) {
      const file = join(tempDirectory, `${index}.html`);
      await writeFile(file, record.html, "utf8");
      htmlFiles.push(file);
    }
    const skillDirectory = join(root, ".github", "skills", "discoverability");
    const upstream = buildUpstreamReport(skillDirectory, htmlFiles, origin);
    collectUpstreamFindings(upstream, pageRecords, origin, errors, notices, recommendations);
  } finally {
    await rm(tempDirectory, { recursive: true, force: true });
  }

  const reportPath = resolve(root, option("--report") ?? "docs/SEO_AUDIT.md");
  const generatedAt = new Date().toISOString();
  const productionOrigin = originIsTest
    ? `Not supplied; local test origin used: ${origin}`
    : origin ?? "Not configured";
  const section = (title, items, empty) =>
    `## ${title}\n\n${items.length ? items.map((item) => `- ${item}`).join("\n") : `- ${empty}`}\n`;
  const report = [
    "# SEO audit report",
    "",
    `Generated: ${generatedAt}`,
    `Routes checked: ${pageRecords.length} (${staticRecords.length} configured public routes and ${articleRecords.length} linked journal articles)`,
    `Production origin: ${productionOrigin}`,
    `Audit server: ${baseUrl.origin}`,
    "",
    section("Errors", unique(errors), "None."),
    section("Warnings", unique(warnings), "None."),
    section("Recommendations", unique(recommendations), "No title/description length recommendations."),
    section("Configuration notices", unique(notices), "None."),
    "## Coverage and limits",
    "",
    "- Server-rendered page metadata, canonical policy, Open Graph/Twitter tags, H1 counts, image alt attributes, local image paths, internal links, JSON-LD, sitemap and robots output were checked.",
    "- The pinned discoverability `audit-meta.mjs` and `extract-jsonld.mjs` scripts were run against saved server-rendered HTML. They make no external requests in this local audit.",
    "- Redirect host tracing was not run because no verified production host is configured; do not infer or add a host redirect.",
    "- Search Console impressions, rankings, Core Web Vitals field data, backlinks and AI citation outcomes are outside this code-only audit.",
    "",
    `Result: ${errors.length ? countLabel(errors.length, "technical error") : "No technical errors"}; ${countLabel(warnings.length, "warning")}; ${countLabel(recommendations.length, "recommendation")}; ${countLabel(notices.length, "configuration notice")}.`,
    "",
  ].join("\n");
  await writeFile(reportPath, report, "utf8");
  process.stdout.write(report);

  if (errors.length || (strict && warnings.length)) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`SEO audit failed: ${error.message}`);
  process.exitCode = 1;
});
