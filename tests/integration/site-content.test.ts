// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { siteGalleryFallback, siteServicesFallback } from "@/config/content";
import { getSiteContent } from "@/lib/site-content";
import { getSiteSettings } from "@/lib/site-settings";
import { isSupabaseConfigured } from "@/lib/supabase/server";

/**
 * The website must never render an empty section or a broken state because the
 * client's Supabase project is absent, empty or unreachable. These assert the
 * degraded-but-complete path: with no configuration the site serves the
 * verified in-repo content and reports an honest "unconfigured" WhatsApp state.
 */

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
  vi.stubEnv("WHATSAPP_NUMBER", "");
  vi.stubEnv("SALON_OPENING_HOURS", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("operation without a configured backend", () => {
  it("reports Supabase as unconfigured", () => {
    expect(isSupabaseConfigured()).toBe(false);
  });

  it("falls back to locally verified content", async () => {
    const content = await getSiteContent();
    expect(content.source).toBe("local");
    expect(content.services).toEqual(siteServicesFallback);
    expect(content.gallery).toEqual(siteGalleryFallback);
    expect(content.services.length).toBeGreaterThan(0);
  });

  it("resolves settings from the verified premises config and no number", async () => {
    const settings = await getSiteSettings();
    expect(settings.source).toBe("premises");
    expect(settings.businessName).toBeTruthy();
    expect(settings.whatsappNumber).toBeNull();
  });
});
