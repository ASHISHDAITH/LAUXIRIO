// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import robots from "@/app/robots";
import { getPageMetadata } from "@/config/seo";
import {
  buildPageMetadata,
  createBusinessStructuredData,
  getSiteOrigin,
  serializeJsonLd,
} from "@/lib/seo";

const originalOrigin = process.env.NEXT_PUBLIC_SITE_URL;

beforeEach(() => {
  delete process.env.NEXT_PUBLIC_SITE_URL;
});

afterEach(() => {
  if (originalOrigin === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
  else process.env.NEXT_PUBLIC_SITE_URL = originalOrigin;
});

describe("getSiteOrigin", () => {
  it("uses the owner-declared Cloudflare website origin when no override is set", () => {
    expect(getSiteOrigin()).toBe("https://velvet-salon-spa.noa660219.workers.dev");
  });

  it("normalises a valid origin", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
    expect(getSiteOrigin()).toBe("https://example.com");
  });

  it("rejects a non-absolute value", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "example.com";
    expect(() => getSiteOrigin()).toThrow(/absolute HTTP\(S\) origin/);
  });

  it("rejects an origin carrying a path", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.com/path";
    expect(() => getSiteOrigin()).toThrow(/without credentials, path, query, or fragment/);
  });
});

describe("buildPageMetadata", () => {
  it("builds absolute canonical and social metadata from the default production origin", () => {
    const metadata = buildPageMetadata({
      path: "/services",
      title: "Services",
      description: "Carefully considered services.",
      type: "website",
      indexable: true,
    });
    expect(metadata.metadataBase?.toString()).toBe("https://velvet-salon-spa.noa660219.workers.dev/");
    expect(metadata.alternates).toEqual({ canonical: "https://velvet-salon-spa.noa660219.workers.dev/services" });
    expect(metadata.robots).toEqual({ index: true, follow: true });
  });

  it("builds canonical and social URLs from a configured origin", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
    const metadata = buildPageMetadata({
      path: "/services",
      title: "Services",
      description: "Carefully considered services.",
      type: "website",
      indexable: true,
    });
    expect(metadata.alternates).toEqual({ canonical: "https://example.com/services" });
    expect(metadata.openGraph?.url).toBe("https://example.com/services");
    expect(metadata.twitter && "card" in metadata.twitter ? metadata.twitter.card : undefined).toBe(
      "summary_large_image",
    );
  });

  it("drops the canonical for non-indexable content", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
    const metadata = buildPageMetadata({
      path: "/journal/draft",
      title: "Draft",
      description: "Not yet published.",
      type: "article",
      indexable: false,
    });
    expect(metadata.alternates).toEqual({});
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });
});

describe("createBusinessStructuredData", () => {
  it("returns a BeautySalon and WebSite graph using the default production origin", () => {
    const data = createBusinessStructuredData();
    expect(data["@context"]).toBe("https://schema.org");
    const graph = data["@graph"] as Array<Record<string, unknown>>;
    expect(graph[0]["@type"]).toBe("BeautySalon");
    expect(graph[1]["@type"]).toBe("WebSite");
    expect(graph[0].url).toBe("https://velvet-salon-spa.noa660219.workers.dev/");
  });

  it("returns a graph with WebSite and BeautySalon when an origin is set", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
    const data = createBusinessStructuredData();
    const graph = data["@graph"] as Array<Record<string, unknown>>;
    expect(Array.isArray(graph)).toBe(true);
    expect(graph[0]["@type"]).toBe("BeautySalon");
    expect(graph[1]["@type"]).toBe("WebSite");
  });
});

describe("journal indexability", () => {
  it("keeps the draft-only journal index out of search until an article is published", () => {
    const metadata = getPageMetadata("/journal");
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(metadata.alternates).toEqual({});
  });
});

describe("robots policy", () => {
  it("allows public search crawlers while keeping API routes private", () => {
    const policy = robots();
    const rules = Array.isArray(policy.rules) ? policy.rules : [policy.rules];
    const agents = rules.flatMap((rule) => Array.isArray(rule.userAgent) ? rule.userAgent : [rule.userAgent]);
    for (const agent of ["Googlebot", "Bingbot", "OAI-SearchBot", "Claude-SearchBot", "PerplexityBot", "*"]) {
      expect(agents).toContain(agent);
    }
    expect(rules.every((rule) => rule.allow === "/" && rule.disallow === "/api/")).toBe(true);
    expect(policy.sitemap).toBe("https://velvet-salon-spa.noa660219.workers.dev/sitemap.xml");
  });
});

describe("serializeJsonLd", () => {
  it("escapes angle brackets so the payload cannot break out of the script tag", () => {
    const serialized = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(serialized).not.toContain("<");
    expect(serialized).toContain("\\u003c");
  });

  it("round-trips a plain object", () => {
    expect(JSON.parse(serializeJsonLd({ a: 1 }))).toEqual({ a: 1 });
  });
});
