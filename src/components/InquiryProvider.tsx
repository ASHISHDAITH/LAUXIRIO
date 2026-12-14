"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * Shares the server-resolved, verified settings with client components.
 *
 * The WhatsApp number is resolved on the server (from the client-owned
 * Supabase `site_settings` record, falling back to a server-only environment
 * variable) and handed to the browser as a plain prop. It is never read from a
 * `NEXT_PUBLIC_*` variable, so no secret is baked into the bundle and the UI can
 * render an honest "unconfigured" state when no verified number exists.
 */
export type InquiryContextValue = {
  businessName: string;
  whatsappNumber: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  openingHours: string | null;
  instagramUrl: string | null;
};

const InquiryContext = createContext<InquiryContextValue>({
  businessName: "Velvet Salon and Spa",
  whatsappNumber: null,
  contactEmail: null,
  contactPhone: null,
  openingHours: null,
  instagramUrl: null,
});

export function InquiryProvider({
  value,
  children,
}: {
  value: InquiryContextValue;
  children: ReactNode;
}) {
  return <InquiryContext.Provider value={value}>{children}</InquiryContext.Provider>;
}

export function useInquiry(): InquiryContextValue {
  return useContext(InquiryContext);
}
