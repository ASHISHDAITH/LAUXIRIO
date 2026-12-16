import type { MetadataRoute } from "next";
import { getSiteOrigin } from "@/lib/seo";

const publicSearchAgents = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "Claude-SearchBot",
  "PerplexityBot",
];

export default function robots(): MetadataRoute.Robots {
  const siteOrigin = getSiteOrigin();
  return {
    rules: [
      {
        userAgent: publicSearchAgents,
        allow: "/",
        disallow: "/api/",
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: "/api/",
      },
    ],
    sitemap: new URL("/sitemap.xml", siteOrigin).toString(),
  };
}
