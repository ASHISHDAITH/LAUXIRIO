"use client";

import WhatsAppInquiry from "@/components/WhatsAppInquiry";
import { useInquiry } from "@/components/InquiryProvider";
import { whatsappMessages } from "@/lib/whatsapp";

/**
 * Sticky mobile inquiry action (Phase 25, CTA #8).
 *
 * A single, always-reachable WhatsApp action on small screens. It renders
 * nothing when no verified number is configured, so it never shows a dead
 * control. The desktop header carries the equivalent action.
 */
export default function MobileInquiryBar() {
  const { whatsappNumber } = useInquiry();
  if (!whatsappNumber) return null;

  return (
    <div className="mobile-inquiry-bar">
      <WhatsAppInquiry
        variant="mobile"
        label="Enquire on WhatsApp"
        message={whatsappMessages.home}
        hideWhenUnconfigured
      />
    </div>
  );
}
