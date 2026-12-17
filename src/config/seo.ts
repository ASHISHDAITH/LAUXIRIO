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
      "Ladies’ haircuts, colour, hair and scalp care and occasion styling at Velvet Salon and Spa in Seawoods, Navi Mumbai.",
    type: "website",
  },
  "/about": {
    title: "About Velvet Salon and Spa | Seawoods",
    description:
      "Learn about Velvet Salon and Spa's consultation-led approach to women's hair and beauty in Seawoods, Navi Mumbai.",
    type: "website",
  },
  "/services": {
    title: "Ladies Salon Services in Seawoods | Velvet Salon and Spa",
    description:
      "Explore haircuts, colour, hair and scalp care, bridal styling and consultations at Velvet Salon and Spa in Seawoods. Enquire directly.",
    type: "website",
  },
  "/gallery": {
    title: "Salon Lookbook | Velvet Salon and Spa",
    description:
      "Browse illustrative stock references for women’s hair, colour and occasion styling. Images are not verified Velvet client results.",
    type: "website",
  },
  "/artists": {
    title: "Hair & Beauty Expertise | Velvet Salon and Spa",
    description:
      "Explore the service specialties at Velvet Salon and Spa in Seawoods, from haircuts and colour to hair and scalp care and occasion styling. Individual staff profiles await owner approval.",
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
      "Ladies’ salon in Seawoods, Navi Mumbai. Google Maps lists daily hours 11:30 AM–8:00 PM. Enquire on WhatsApp.",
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
