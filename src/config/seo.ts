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
    title: "Hair, Beauty & Grooming in Seawoods | Velvet Salon and Spa",
    description:
      "Consultation-led cuts, colour, grooming and hair care at Velvet Salon and Spa in Seawoods, Navi Mumbai.",
    type: "website",
  },
  "/about": {
    title: "About Velvet Salon and Spa | Seawoods",
    description:
      "Learn about Velvet Salon and Spa's consultation-led approach to hair and personal style in Seawoods, Navi Mumbai.",
    type: "website",
  },
  "/services": {
    title: "Hair & Beauty Services | Velvet Salon and Spa",
    description:
      "Explore cuts, dimensional colour, scalp care, grooming and bridal services at Velvet Salon and Spa. Confirm scope and applicable prices before booking.",
    type: "website",
  },
  "/gallery": {
    title: "Salon Lookbook | Velvet Salon and Spa",
    description:
      "Browse illustrative hair, colour and styling references. Images are concept or stock examples, not verified client results.",
    type: "website",
  },
  "/artists": {
    title: "Salon Artists | Velvet Salon and Spa",
    description:
      "Artist portraits and role labels are placeholders; confirmed names, biographies and availability will be added after approval.",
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
  "/booking": {
    title: "Book an Appointment | Velvet Salon and Spa",
    description:
      "Request an appointment for cuts, colour and grooming at Velvet Salon and Spa. Requests remain pending until confirmed.",
    type: "website",
  },
  "/contact": {
    title: "Contact & Location | Velvet Salon and Spa",
    description:
      "Find the confirmed Seawoods West address for Velvet Salon and Spa. Telephone, email and opening hours are not available.",
    type: "website",
  },
  "/privacy": {
    title: "Privacy | Velvet Salon and Spa",
    description:
      "Review how Velvet Salon and Spa handles appointment requests, including the information collected and its configured storage.",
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
