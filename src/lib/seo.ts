import type { Metadata } from "next";
import { business } from "@/config/business";

const socialImagePath = "/og-image.png";
const socialImageAlt =
  "Velvet Salon and Spa, a considered hair and beauty experience in Seawoods, Navi Mumbai.";

export type PageMetadataInput = {
  path: string;
  title: string;
  description: string;
  type: "website" | "article";
  indexable: boolean;
};

export function getSiteOrigin(): string | undefined {
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configuredOrigin) return undefined;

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
  const pageUrl = origin ? new URL(input.path, `${origin}/`).toString() : undefined;
  const imageUrl = origin ? new URL(socialImagePath, `${origin}/`).toString() : undefined;
  const socialImage = imageUrl
    ? [{ url: imageUrl, width: 1200, height: 630, alt: socialImageAlt }]
    : undefined;

  return {
    ...(origin ? { metadataBase: new URL(origin) } : {}),
    title: input.title,
    description: input.description,
    alternates: input.indexable && pageUrl ? { canonical: pageUrl } : {},
    robots: { index: input.indexable, follow: true },
    openGraph: {
      title: input.title,
      description: input.description,
      siteName: business.name,
      type: input.type,
      ...(pageUrl ? { url: pageUrl } : {}),
      ...(socialImage ? { images: socialImage } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  };
}

export function createBusinessStructuredData(): Record<string, unknown> {
  const origin = getSiteOrigin();
  const businessId = origin ? new URL("/#business", origin).toString() : undefined;
  const siteUrl = origin ? new URL("/", origin).toString() : undefined;
  const localBusiness: Record<string, unknown> = {
    "@type": "BeautySalon",
    name: business.name,
    description: `${business.name} in ${business.address.addressLocality}, ${business.address.addressRegion}.`,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address.streetAddress,
      addressLocality: business.address.addressLocality,
      addressRegion: business.address.addressRegion,
      postalCode: business.address.postalCode,
      addressCountry: business.address.addressCountry,
    },
    hasMap: business.googleMapsUrl,
    ...(businessId ? { "@id": businessId } : {}),
    ...(siteUrl ? { url: siteUrl } : {}),
  };

  if (!origin || !businessId || !siteUrl) {
    return { "@context": "https://schema.org", ...localBusiness };
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      localBusiness,
      {
        "@type": "WebSite",
        "@id": new URL("/#website", origin).toString(),
        name: business.name,
        url: siteUrl,
        publisher: { "@id": businessId },
      },
    ],
  };
}

export function serializeJsonLd(value: Record<string, unknown>): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
