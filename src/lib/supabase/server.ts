import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

/**
 * Read-only Supabase client for the client-owned project (Phase 25).
 *
 * The website has no user authentication, so — per the current Supabase
 * guidance — there is no cookie/middleware wiring here and no `@supabase/ssr`
 * dependency (the SSR helper exists for cookie-based auth sessions only). A
 * single `@supabase/supabase-js` client with the browser-safe publishable key
 * is created per server request and is only ever used for public reads, which
 * Row Level Security restricts to `published = true` rows.
 *
 * Only the publishable/anon key is read. A service-role key or any secret key
 * must never be referenced here: nothing in this module is designed to bypass
 * RLS, and no secret may be exposed to the browser.
 */

export type SupabaseEnv = {
  url: string;
  publishableKey: string;
};

type PublicProcessEnv = {
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
};

function readEnv(): PublicProcessEnv {
  return process.env as unknown as PublicProcessEnv;
}

/**
 * Resolves the Supabase URL + publishable key. Returns `null` when the project
 * is not configured, which is the expected state until the owner supplies the
 * project URL and publishable key. A misconfigured non-URL value is treated as
 * "not configured" so the site falls back to locally published content rather
 * than failing.
 */
export function getSupabaseEnv(): SupabaseEnv | null {
  const env = readEnv();
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = (
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    ""
  ).trim();
  if (!url || !publishableKey) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
  } catch {
    return null;
  }
  return { url, publishableKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnv() !== null;
}

/** Hostname of the configured Supabase project, used to allow its Storage CDN in `next/image`. */
export function getSupabaseHostname(): string | null {
  const env = getSupabaseEnv();
  if (!env) return null;
  try {
    return new URL(env.url).hostname;
  } catch {
    return null;
  }
}

let cached: SupabaseClient<Database> | null = null;

/**
 * Returns a read-only client, or `null` when Supabase is not configured. Callers
 * must treat `null` (and any query error) as "fall back to published local
 * content" rather than as a fatal error.
 */
export function getSupabaseClient(): SupabaseClient<Database> | null {
  const env = getSupabaseEnv();
  if (!env) return null;
  if (!cached) {
    cached = createClient<Database>(env.url, env.publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { headers: { "x-application-name": "velvet-salon-website" } },
    });
  }
  return cached;
}
