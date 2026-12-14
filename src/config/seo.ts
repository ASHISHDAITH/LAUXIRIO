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
    title: "Unisex Hair Salon in Seawoods West, Navi Mumbai | Velvet Salon and Spa",
    description:
      "Haircuts, colour and highlights, curls and texture, hair treatments, grooming and bridal hair at Velvet Salon and Spa, Sector 44A, Seawoods West. Plan your visit on WhatsApp.",
    type: "website",
  },
  "/about": {
    title: "About Velvet Salon and Spa | Unisex Salon in Seawoods",
    description:
      "Velvet Salon and Spa is a consultation-led unisex hair salon in Seawoods West, Navi Mumbai, for cuts, colour, texture, grooming and bridal hair.",
    type: "website",
  },
  "/services": {
    title: "Salon Services Menu: Haircuts, Colour, Grooming & Bridal | Velvet Salon and Spa",
    description:
      "Haircuts and styling, colour and highlights, texture and curls, treatments and scalp care, grooming and barbering, and bridal hair in Seawoods West, Navi Mumbai. Prices confirmed on enquiry.",
    type: "website",
  },
  "/gallery": {
    title: "Hair Lookbook: Cuts, Colour, Curls & Bridal | Velvet Salon and Spa",
    description:
      "Browse illustrated style references for haircuts, colour, highlights, curls, styling, bridal and grooming to bring to your consultation in Seawoods. Not photographs of client work.",
    type: "website",
  },
  "/artists": {
    title: "Hair, Colour & Grooming Artists | Velvet Salon and Spa",
    description:
      "Meet the hair, colour, grooming and bridal specialists at Velvet Salon and Spa in Seawoods West. Names and portfolios are published once each artist approves them.",
    type: "website",
  },
  "/experience": {
    title: "Your Visit to the Studio | Velvet Salon and Spa, Seawoods",
    description:
      "What to expect at Velvet Salon and Spa in Seawoods West: arrival, consultation, wash and care, and the finish. Directions to Shop No. 4, Sector 44A.",
    type: "website",
  },
  "/journal": {
    title: "Hair & Beauty Journal | Velvet Salon and Spa",
    description:
      "Read salon editorial previews about hair colour, precision cuts and texture. Draft articles await owner review.",
    type: "website",
  },
  "/contact": {
    title: "Plan Your Visit & Directions | Velvet Salon and Spa, Seawoods West",
    description:
      "Request an appointment at Velvet Salon and Spa, Shop No. 4, Sector 44A, Seawoods West, Navi Mumbai: choose a service, artist and time, then send it on WhatsApp.",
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
