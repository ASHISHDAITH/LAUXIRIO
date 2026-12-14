import { business } from "@/config/business";
import { getSupabaseClient } from "@/lib/supabase/server";
import type { SiteSettingsRow } from "@/lib/supabase/types";
import { normalizeWhatsAppNumber } from "@/lib/whatsapp";

/**
 * Verified public site settings (Phase 25).
 *
 * Precedence:
 *   1. The client-owned Supabase `site_settings` record (approved content).
 *   2. Server-only environment configuration (`WHATSAPP_NUMBER` and optional
 *      contact values). These are NOT `NEXT_PUBLIC_*` variables, so nothing is
 *      baked into the browser bundle.
 *   3. The locally verified business configuration (name + address).
 *
 * If no verified WhatsApp number is available the resolver returns `null`
 * rather than a placeholder, so the UI renders an honest "unconfigured" state.
 */

export type SiteSettings = {
  businessName: string;
  whatsappNumber: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  address: string;
  openingHours: string | null;
  instagramUrl: string | null;
  mapsUrl: string;
  source: "supabase" | "environment" | "premises";
};

function envValue(name: string): string | null {
  const raw = (process.env as Record<string, string | undefined>)[name]?.trim();
  return raw ? raw : null;
}

function fromRow(row: SiteSettingsRow): Partial<SiteSettings> {
  return {
    businessName: row.business_name?.trim() || undefined,
    whatsappNumber: normalizeWhatsAppNumber(row.whatsapp_number) ?? undefined,
    contactEmail: row.contact_email?.trim() || undefined,
    contactPhone: row.contact_phone?.trim() || undefined,
    address: row.address_lines?.trim() || undefined,
    openingHours: row.opening_hours?.trim() || undefined,
    instagramUrl: row.instagram_url?.trim() || undefined,
    mapsUrl: row.maps_url?.trim() || undefined,
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const base: SiteSettings = {
    businessName: business.name,
    whatsappNumber: normalizeWhatsAppNumber(envValue("WHATSAPP_NUMBER")),
    contactEmail: envValue("SALON_CONTACT_EMAIL"),
    contactPhone: envValue("SALON_CONTACT_PHONE"),
    address: business.address.formatted,
    openingHours: envValue("SALON_OPENING_HOURS"),
    instagramUrl: envValue("SALON_INSTAGRAM_URL"),
    mapsUrl: business.googleMapsUrl,
    source: "premises",
  };

  const client = getSupabaseClient();
  if (!client) return base;

  try {
    const { data, error } = await client
      .from("site_settings")
      .select("*")
      .limit(1)
      .maybeSingle();
    if (error || !data) return base;

    const row = fromRow(data);
    const merged: SiteSettings = {
      businessName: row.businessName ?? base.businessName,
      whatsappNumber: row.whatsappNumber ?? base.whatsappNumber,
      contactEmail: row.contactEmail ?? base.contactEmail,
      contactPhone: row.contactPhone ?? base.contactPhone,
      address: row.address ?? base.address,
      openingHours: row.openingHours ?? base.openingHours,
      instagramUrl: row.instagramUrl ?? base.instagramUrl,
      mapsUrl: row.mapsUrl ?? base.mapsUrl,
      source: "supabase",
    };
    if (!merged.whatsappNumber && base.whatsappNumber) {
      merged.whatsappNumber = base.whatsappNumber;
    }
    return merged;
  } catch {
    // A Supabase outage must never take the marketing site down: fall back to
    // the verified local configuration. No connection details are logged.
    return base;
  }
}
