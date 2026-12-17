import type { Metadata } from "next";
import { business } from "@/config/business";
import { homepageFaqItems } from "@/config/homepage-faq";

const DEFAULT_SITE_ORIGIN = "https://velvet-salon-spa.noa660219.workers.dev";
const socialImagePath = "/og-image.png";
const socialImageAlt =
  "Velvet Salon and Spa, a ladies’ hair and beauty salon in Seawoods, Navi Mumbai.";

export type PageMetadataInput = {
  path: string;
  title: string;
  description: string;
  type: "website" | "article";
  indexable: boolean;
};

export function getSiteOrigin(): string {
  // Use the owner-confirmed Cloudflare Worker URL when a build environment does
  // not provide an explicit public origin. A verified custom domain can still
  // override this with NEXT_PUBLIC_SITE_URL at build time.
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_ORIGIN;

  let parsed: URL;
  try {
    parsed = new URL(configuredOrigin);
  } catch {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be an absolute HTTP(S) origin, such as https://example.com.",
    );
  }

  if (
    !["http:", "https:"].includes(parsed.protocol) ||
    parsed.username ||
    parsed.password ||
    (parsed.pathname !== "/" && parsed.pathname !== "") ||
    parsed.search ||
    parsed.hash
  ) {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must contain only an HTTP(S) origin, without credentials, path, query, or fragment.",
    );
  }

  return parsed.origin;
}

export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const origin = getSiteOrigin();
  const pageUrl = new URL(input.path, `${origin}/`).toString();
  const imageUrl = new URL(socialImagePath, `${origin}/`).toString();
  const socialImage = [{ url: imageUrl, width: 1200, height: 630, alt: socialImageAlt }];

  return {
    metadataBase: new URL(origin),
    title: input.title,
    description: input.description,
    alternates: input.indexable ? { canonical: pageUrl } : {},
    robots: { index: input.indexable, follow: true },
    openGraph: {
      title: input.title,
      description: input.description,
      siteName: business.name,
      type: input.type,
      url: pageUrl,
      images: socialImage,
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [imageUrl],
    },
  };
}

export function createBusinessStructuredData(): Record<string, unknown> {
  const origin = getSiteOrigin();
  const businessId = new URL("/#business", origin).toString();
  const siteUrl = new URL("/", origin).toString();
  const localBusiness: Record<string, unknown> = {
    // One entity with both generic and salon-specific types. Do not create a
    // second Organization with duplicate identity data.
    "@type": ["Organization", "LocalBusiness", "BeautySalon"],
    "@id": businessId,
    name: business.name,
    description: business.description,
    url: siteUrl,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address.streetAddress,
      addressLocality: business.address.addressLocality,
      addressRegion: business.address.addressRegion,
      postalCode: business.address.postalCode,
      addressCountry: business.address.addressCountry,
    },
    hasMap: business.googleMapsUrl,
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: business.openingHoursSpecification.dayOfWeek.map(
        (day) => `https://schema.org/${day}`,
      ),
      opens: business.openingHoursSpecification.opens,
      closes: business.openingHoursSpecification.closes,
    },
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      localBusiness,
      {
        "@type": "WebSite",
        "@id": new URL("/#website", origin).toString(),
        name: business.name,
        url: siteUrl,
        inLanguage: "en",
        publisher: { "@id": businessId },
      },
    ],
  };
}

export function serializeJsonLd(value: Record<string, unknown>): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}


/**
 * A page-specific FAQ graph generated from the same Q&A rendered on the
 * homepage. This is descriptive markup, not a promise of a Google rich result.
 */
export function createHomepageFaqStructuredData(): Record<string, unknown> {
  const origin = getSiteOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": new URL("/#homepage-faq", origin).toString(),
    mainEntity: homepageFaqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
