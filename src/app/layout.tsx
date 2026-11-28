import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import SiteChrome from "@/components/SiteChrome";
import { business } from "@/config/business";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  ...(process.env.NEXT_PUBLIC_SITE_URL
    ? { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL) }
    : {}),
  title: `${business.name} | Seawoods, Navi Mumbai`,
  description: `${business.name}, ${business.address.formatted}.`,
  ...(process.env.NEXT_PUBLIC_SITE_URL
    ? { alternates: { canonical: new URL("/", process.env.NEXT_PUBLIC_SITE_URL).toString() } }
    : {}),
  robots: { index: true, follow: true },
  openGraph: {
    title: `${business.name} | Seawoods, Navi Mumbai`,
    description: `${business.name}, ${business.address.formatted}.`,
    type: "website",
    ...(process.env.NEXT_PUBLIC_SITE_URL
      ? { url: new URL("/", process.env.NEXT_PUBLIC_SITE_URL).toString() }
      : {}),
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const localBusiness = {
    "@context": "https://schema.org",
    "@type": "BeautySalon",
    name: business.name,
    description: `${business.name}, ${business.address.formatted}.`,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address.streetAddress,
      addressLocality: business.address.addressLocality,
      addressRegion: business.address.addressRegion,
      postalCode: business.address.postalCode,
      addressCountry: business.address.addressCountry,
    },
    hasMap: business.googleMapsUrl,
    ...(process.env.NEXT_PUBLIC_SITE_URL
      ? { url: new URL(process.env.NEXT_PUBLIC_SITE_URL).toString() }
      : {}),
  };

  return (
    <html lang="en" className={`${dmSans.variable} ${cormorant.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusiness).replace(/</g, "\\u003c"),
          }}
        />
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
