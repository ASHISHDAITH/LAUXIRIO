import { connection, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/server";

/**
 * Container/uptime readiness probe.
 *
 * The website depends on no self-managed infrastructure: content is either
 * published locally in the repository or read from the client's public,
 * read-only Supabase project, and enquiries leave the site through the
 * customer's own WhatsApp client. There is therefore nothing to network-probe
 * here, and the probe deliberately performs no outbound call.
 *
 * It reports only coarse status — never a URL, key, host or credential:
 * - `content`: "supabase" when the project is configured (public reads only),
 *   otherwise "local" (the verified in-repo content is served).
 * - `whatsapp`: "configured" when a verified number is present, otherwise
 *   "unconfigured" (the UI renders an honest pending state).
 *
 * The endpoint always answers 200 while the application is serving.
 */
export async function GET() {
  // Force request-time rendering so the reported configuration is live rather
  // than frozen into a build-time prerender.
  await connection();

  const whatsappConfigured = Boolean((process.env.WHATSAPP_NUMBER ?? "").trim());

  return NextResponse.json(
    {
      status: "ok",
      checks: {
        content: isSupabaseConfigured() ? "supabase" : "local",
        whatsapp: whatsappConfigured ? "configured" : "unconfigured",
      },
    },
    { status: 200 },
  );
}
