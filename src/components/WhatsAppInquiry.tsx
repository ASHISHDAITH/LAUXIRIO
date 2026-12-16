"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { useInquiry } from "@/components/InquiryProvider";

export type WhatsAppVariant = "button" | "text" | "nav" | "mobile";

type WhatsAppInquiryProps = {
  /** Prefilled, customer-visible message. Kept short and free of personal data. */
  message: string;
  /** Visible label. */
  label: string;
  variant?: WhatsAppVariant;
  className?: string;
  /** Extra context for assistive technology (e.g. the service name). */
  context?: string;
  /** When true, nothing is rendered if no verified number is configured. */
  hideWhenUnconfigured?: boolean;
  /**
   * Internal page used when WhatsApp is not configured. Keeps the action
   * useful without inventing a number or a booking confirmation.
   */
  fallbackHref?: string;
  fallbackLabel?: string;
  /** Optional click handler (e.g. to close an open mobile menu). */
  onClick?: () => void;
};

function WhatsAppGlyph() {
  return (
    <svg
      className="whatsapp-glyph"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.32 4.96L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 1.67c2.2 0 4.27.86 5.82 2.42a8.19 8.19 0 0 1 2.42 5.82c0 4.54-3.7 8.24-8.25 8.24a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24Zm-3.6 4.16c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.44 1.03 2.6c.13.17 1.75 2.79 4.36 3.8 2.17.85 2.61.68 3.08.63.47-.04 1.52-.62 1.74-1.22.21-.6.21-1.11.15-1.22-.06-.1-.23-.17-.48-.29-.25-.12-1.52-.75-1.75-.83-.23-.09-.4-.13-.57.12-.17.25-.66.83-.81.99-.15.17-.29.19-.54.06-.25-.13-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.39.11-.51.11-.11.25-.29.38-.44.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.12-.53-1.41-.74-1.93-.19-.5-.39-.43-.54-.44l-.5-.01Z"
      />
    </svg>
  );
}

/**
 * A single WhatsApp inquiry action.
 *
 * Renders the official click-to-chat link (`https://wa.me/<number>?text=...`)
 * in a new tab with `rel="noopener noreferrer"` and an accessible label. When no
 * verified number is configured it renders an honest note (or nothing, for the
 * compact navigation placement) instead of a broken or dummy link.
 */
export default function WhatsAppInquiry({
  message,
  label,
  variant = "button",
  className = "",
  context,
  hideWhenUnconfigured = false,
  fallbackHref,
  fallbackLabel = "Contact the salon",
  onClick,
}: WhatsAppInquiryProps) {
  const { whatsappNumber } = useInquiry();
  const href = buildWhatsAppLink(whatsappNumber, message);
  const classes = ["whatsapp-inquiry", `whatsapp-${variant}`, className].filter(Boolean).join(" ");

  if (!href) {
    if (fallbackHref) {
      return (
        <Link className={classes} href={fallbackHref} onClick={onClick}>
          <span>{fallbackLabel}</span>
          {(variant === "button" || variant === "nav" || variant === "mobile") && (
            <ArrowRight size={15} aria-hidden="true" />
          )}
        </Link>
      );
    }
    if (hideWhenUnconfigured) return null;
    return (
      <span className={`${classes} is-unconfigured`} role="note">
        WhatsApp enquiries are not configured yet. Please check back shortly.
      </span>
    );
  }

  const ariaLabel = context
    ? `${label} — about ${context}. Opens WhatsApp in a new tab.`
    : `${label} — opens WhatsApp in a new tab.`;

  return (
    <a
      className={classes}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      onClick={onClick}
    >
      <WhatsAppGlyph />
      <span>{label}</span>
      {variant === "button" && <ArrowRight size={15} aria-hidden="true" />}
    </a>
  );
}
