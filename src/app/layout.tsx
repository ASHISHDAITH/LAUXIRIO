import type { ReactNode } from "react";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import SiteChrome from "@/components/SiteChrome";
import WebVitals from "@/components/WebVitals";
import MobileInquiryBar from "@/components/MobileInquiryBar";
import { InquiryProvider } from "@/components/InquiryProvider";
import { getSiteSettings } from "@/lib/site-settings";
import { getPageMetadata } from "@/config/seo";
import { createBusinessStructuredData, serializeJsonLd } from "@/lib/seo";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata = getPageMetadata("/");

export default async function RootLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <html lang="en" className={`${dmSans.variable} ${cormorant.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(createBusinessStructuredData()) }}
        />
        <InquiryProvider
          value={{
            businessName: settings.businessName,
            whatsappNumber: settings.whatsappNumber,
            contactEmail: settings.contactEmail,
            contactPhone: settings.contactPhone,
            openingHours: settings.openingHours,
            instagramUrl: settings.instagramUrl,
          }}
        >
          <SiteChrome>{children}</SiteChrome>
          <WebVitals />
          <MobileInquiryBar />
        </InquiryProvider>
      </body>
    </html>
  );
}
