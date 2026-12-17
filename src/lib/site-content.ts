import {
  siteArtistsFallback,
  siteGalleryFallback,
  siteServicesFallback,
  type SiteArtist,
  type SiteGalleryItem,
  type SiteService,
} from "@/config/content";
import type { MediaImage, MediaStatus } from "@/config/media";
import { getSupabaseClient } from "@/lib/supabase/server";
import type { GalleryItemRow, ServiceRow, TeamMemberRow } from "@/lib/supabase/types";

/**
 * Server-side website content access (Phase 25).
 *
 * Published content is read from the client-owned Supabase project. Every read
 * is defensive: when Supabase is not configured, unreachable, empty, or returns
 * an error, the page falls back to the locally verified, project-owned content
 * in `src/config/content.ts` and `src/config/media.ts`. The site therefore never
 * renders an empty section or a broken state because of a backend problem.
 *
 * Only public, `published = true` rows can ever be returned (enforced by RLS);
 * this module holds no privileged key.
 */

export type SiteContentSource = "supabase" | "local";

export type SiteContent = {
  services: readonly SiteService[];
  gallery: readonly SiteGalleryItem[];
  artists: readonly SiteArtist[];
  source: SiteContentSource;
};

function toMediaImage(input: {
  id: string;
  src: string;
  alt: string;
  width?: number | null;
  height?: number | null;
  rightsState?: string | null;
}): MediaImage {
  const status: MediaStatus = /licensed/i.test(input.rightsState ?? "")
    ? "approved-licensed"
    : input.rightsState && /approv/i.test(input.rightsState)
      ? "approved-owned"
      : "unverified-placeholder";
  return {
    id: input.id,
    src: input.src,
    alt: input.alt,
    width: input.width ?? null,
    height: input.height ?? null,
    creator: null,
    sourceUrl: null,
    licenseUrl: null,
    thirdPartyRightsEvidence: null,
    acquisitionDate: null,
    intendedPlacement: ["Supabase-managed website content"],
    status,
  };
}

const excludedWomenSalonCopy = /\b(?:unisex|men(?:'s|s)?|male|gents?|barber(?:ing)?|beard|grooming)\b/i;

function isExcludedServiceCopy(...values: Array<string | null | undefined>): boolean {
  return excludedWomenSalonCopy.test(values.filter(Boolean).join(" "));
}

function mapService(row: ServiceRow, index: number): SiteService | null {
  if (!row.slug || !row.name || !row.image_path) return null;
  if (isExcludedServiceCopy(row.slug, row.name, row.category, row.description)) return null;
  return {
    id: row.slug,
    number: String(index + 1).padStart(2, "0"),
    title: row.name,
    category: row.category ?? "Styling",
    filters: row.category ? [row.category] : [],
    description: row.description ?? "",
    image: toMediaImage({
      id: `supabase-service-${row.slug}`,
      src: row.image_path,
      alt: row.image_alt ?? `${row.name} at Velvet Salon and Spa`,
      width: row.image_width,
      height: row.image_height,
      rightsState: "approved",
    }),
  };
}

function mapGalleryItem(row: GalleryItemRow): SiteGalleryItem | null {
  if (!row.media_path || !row.title) return null;
  if (isExcludedServiceCopy(row.title, row.category, row.alt_text)) return null;
  return {
    id: row.id,
    title: row.title,
    label: row.category ?? "Editorial",
    categories: row.category ? [row.category] : [],
    orientation: row.orientation === "landscape" ? "landscape" : "portrait",
    image: toMediaImage({
      id: `supabase-gallery-${row.id}`,
      src: row.media_path,
      alt: row.alt_text,
      rightsState: row.rights_state,
    }),
  };
}

function mapArtist(row: TeamMemberRow): SiteArtist | null {
  if (!row.name || !row.role || !row.image_path) return null;
  if (isExcludedServiceCopy(row.role, ...(row.specialties ?? []))) return null;
  return {
    id: row.id,
    role: row.role,
    specialties: (row.specialties ?? []).filter((item) => !isExcludedServiceCopy(item)).join(" · "),
    image: toMediaImage({
      id: `supabase-artist-${row.id}`,
      src: row.image_path,
      alt: row.image_alt ?? `${row.name}, ${row.role} at Velvet Salon and Spa`,
      rightsState: "approved",
    }),
  };
}

export async function getSiteContent(): Promise<SiteContent> {
  const local: SiteContent = {
    services: siteServicesFallback,
    gallery: siteGalleryFallback,
    artists: siteArtistsFallback,
    source: "local",
  };

  const client = getSupabaseClient();
  if (!client) return local;

  try {
    const [servicesResult, galleryResult, artistsResult] = await Promise.all([
      client.from("services").select("*").eq("published", true).order("sort_order"),
      client.from("gallery_items").select("*").eq("published", true).order("sort_order"),
      client.from("team_members").select("*").eq("published", true).order("sort_order"),
    ]);

    if (servicesResult.error || galleryResult.error || artistsResult.error) return local;

    const services = (servicesResult.data ?? [])
      .map((row, index) => mapService(row, index))
      .filter((item): item is SiteService => item !== null);
    const gallery = (galleryResult.data ?? [])
      .map(mapGalleryItem)
      .filter((item): item is SiteGalleryItem => item !== null);
    const artists = (artistsResult.data ?? [])
      .map(mapArtist)
      .filter((item): item is SiteArtist => item !== null);

    // An empty Supabase table means "not populated yet", not "publish nothing":
    // per-section fallback keeps every page complete.
    return {
      services: services.length ? services : local.services,
      gallery: gallery.length ? gallery : local.gallery,
      artists: artists.length ? artists : local.artists,
      source: services.length || gallery.length || artists.length ? "supabase" : "local",
    };
  } catch {
    // Backend outage: serve verified local content. No connection details logged.
    return local;
  }
}
