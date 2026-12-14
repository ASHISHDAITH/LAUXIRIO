"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import WhatsAppInquiry from "@/components/WhatsAppInquiry";
import { useInquiry } from "@/components/InquiryProvider";
import { whatsappMessages } from "@/lib/whatsapp";

/**
 * Sticky mobile inquiry action (Phase 25, CTA #8).
 *
 * An always-reachable action on small screens: the visit planner, plus a
 * direct WhatsApp link only when a verified number is configured (so it never
 * shows a dead control). Hidden on /contact, where the planner is the page.
 */
export default function MobileInquiryBar() {
  const { whatsappNumber } = useInquiry();
  const pathname = usePathname();
  if (pathname === "/contact") return null;

  return (
    <div className={whatsappNumber ? "mobile-inquiry-bar has-whatsapp" : "mobile-inquiry-bar"}>
      <Link className="mobile-plan-link" href="/contact#plan">Plan your visit</Link>
      {whatsappNumber && (
        <WhatsAppInquiry
          variant="mobile"
          label="WhatsApp"
          message={whatsappMessages.home}
          hideWhenUnconfigured
        />
      )}
    </div>
  );
}
