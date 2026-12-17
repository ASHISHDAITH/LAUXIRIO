import { journalArticles, type JournalArticle } from "@/config/content";
import { buildPageMetadata, type PageMetadataInput } from "@/lib/seo";
import routeManifest from "./seo-routes.json";

type RouteDefinition = {
  path: string;
  indexable: boolean;
};

export const publicSeoRoutes = routeManifest.routes as readonly RouteDefinition[];

const pageCopy: Record<string, Pick<PageMetadataInput, "title" | "description" | "type">> = {
  "/": {
    title: "Ladies Salon & Spa in Seawoods | Velvet Salon and Spa",
    description:
      "Women’s haircuts, colour, hair and scalp care, and occasion styling at Velvet Salon and Spa, a beauty salon in Seawoods, Navi Mumbai. Enquire to confirm service details.",
    type: "website",
  },
  "/about": {
    title: "About Velvet Salon and Spa | Seawoods",
    description:
      "Learn about Velvet Salon and Spa's consultation-led approach to women's hair and beauty in Seawoods, Navi Mumbai.",
    type: "website",
  },
  "/services": {
    title: "Ladies Hair & Beauty Services in Seawoods | Velvet Salon and Spa",
    description:
      "Explore haircuts, dimensional colour, hair and scalp care, and bridal or occasion styling at Velvet Salon and Spa in Seawoods, Navi Mumbai. Enquire to confirm suitability, scope, timing and price.",
    type: "website",
  },
  "/gallery": {
    title: "Salon Lookbook | Velvet Salon and Spa",
    description:
      "Browse illustrative hair, colour and styling references. Images are original studio artwork, not photographs or verified client results.",
    type: "website",
  },
  "/artists": {
    title: "Salon Artists | Velvet Salon and Spa",
    description:
      "Artist artwork and role labels are illustrative; confirmed names, biographies and availability will be added after approval.",
    type: "website",
  },
  "/experience": {
    title: "Salon Experience | Velvet Salon and Spa",
    description:
      "Explore the developing Velvet Salon and Spa experience in Seawoods. Facilities and accessibility details await confirmation.",
    type: "website",
  },
  "/journal": {
    title: "Hair & Beauty Journal | Velvet Salon and Spa",
    description:
      "Read salon editorial previews about hair colour, precision cuts and texture. Draft articles await owner review.",
    type: "website",
  },
  "/contact": {
    title: "Contact Velvet Salon and Spa | Seawoods, Navi Mumbai",
    description:
      "Find Velvet Salon and Spa, a ladies’ hair and beauty salon in Seawoods West. The Google Maps listing shows daily hours of 11:30 AM–8:00 PM; enquiries are handled on WhatsApp.",
    type: "website",
  },
  "/privacy": {
    title: "Privacy | Velvet Salon and Spa",
    description:
      "How Velvet Salon and Spa handles enquiries: WhatsApp keeps the conversation on your own device, and the website stores no personal data.",
    type: "website",
  },
};

for (const route of publicSeoRoutes) {
  if (!pageCopy[route.path]) {
    throw new Error(`Missing SEO metadata configuration for public route ${route.path}`);
  }
}

for (const path of Object.keys(pageCopy)) {
  if (!publicSeoRoutes.some((route) => route.path === path)) {
    throw new Error(`SEO metadata configured for an unknown public route: ${path}`);
  }
}

export const contentRouteSlugs = publicSeoRoutes
  .filter((route) => route.path !== "/")
  .map((route) => route.path.slice(1));

export function getPageMetadata(path: string) {
  const route = publicSeoRoutes.find((item) => item.path === path);
  const copy = pageCopy[path];
  if (!route || !copy) return {};

  return buildPageMetadata({
    path: route.path,
    ...copy,
    indexable: route.indexable,
  });
}

export function getJournalArticleMetadata(article: JournalArticle) {
  return buildPageMetadata({
    path: `/journal/${article.slug}`,
    title: `${article.title} | Velvet Salon and Spa`,
    description: article.excerpt,
    type: "article",
    indexable: article.publicationStatus === "published",
  });
}

export function getIndexableJournalArticles() {
  return journalArticles.filter((article) => article.publicationStatus === "published");
}
