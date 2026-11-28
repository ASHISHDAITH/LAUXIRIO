import type { MetadataRoute } from "next";
import { getIndexableJournalArticles, publicSeoRoutes } from "@/config/seo";
import { getSiteOrigin } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteOrigin = getSiteOrigin();
  if (!siteOrigin) return [];

  const staticRoutes = publicSeoRoutes.filter((route) => route.indexable);
  const articleRoutes = getIndexableJournalArticles().map((article) => ({
    path: `/journal/${article.slug}`,
  }));

  return [...staticRoutes, ...articleRoutes].map((route) => ({
    url: new URL(route.path, `${siteOrigin}/`).toString(),
  }));
}
