import type { ReactNode } from "react";
import { Suspense } from "react";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import "./premium.css";
import SiteLayoutContent from "@/components/SiteLayoutContent";
import { getPageMetadata } from "@/config/seo";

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

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${cormorant.variable}`}>
      <body>
        <Suspense fallback={null}>
          <SiteLayoutContent>{children}</SiteLayoutContent>
        </Suspense>
      </body>
    </html>
  );
}
