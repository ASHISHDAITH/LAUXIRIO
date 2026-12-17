import type { ReactNode } from "react";
import SiteChrome from "@/components/SiteChrome";
import VelvetMotionProvider from "@/components/VelvetMotionProvider";
import WebVitals from "@/components/WebVitals";
import MobileInquiryBar from "@/components/MobileInquiryBar";
import { InquiryProvider } from "@/components/InquiryProvider";
import { getSiteSettings } from "@/lib/site-settings";
import { createBusinessStructuredData, serializeJsonLd } from "@/lib/seo";

export default async function SiteLayoutContent({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <>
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
        <VelvetMotionProvider>
          <SiteChrome>{children}</SiteChrome>
        </VelvetMotionProvider>
        <WebVitals />
        <MobileInquiryBar />
      </InquiryProvider>
    </>
  );
}
