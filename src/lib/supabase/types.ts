/**
 * TypeScript types for the client-owned Supabase project (Phase 25).
 *
 * These mirror `supabase/migrations/0001_site_content.sql`. Every table lives
 * in the exposed `public` schema with Row Level Security enabled and a
 * public-read policy limited to `published = true` rows, so the browser-visible
 * publishable key can only ever read approved website content.
 */

export type PublicationColumns = {
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type SiteSettingsRow = {
  id: string;
  business_name: string | null;
  whatsapp_number: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  address_lines: string | null;
  opening_hours: string | null;
  instagram_url: string | null;
  maps_url: string | null;
  updated_at: string;
};

export type ServiceRow = PublicationColumns & {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string | null;
  image_path: string | null;
  image_alt: string | null;
  image_width: number | null;
  image_height: number | null;
  price_note: string | null;
};

export type GalleryItemRow = PublicationColumns & {
  id: string;
  title: string;
  media_path: string;
  alt_text: string;
  category: string;
  orientation: string;
  rights_state: string;
};

export type TeamMemberRow = PublicationColumns & {
  id: string;
  name: string;
  role: string;
  profile: string | null;
  image_path: string | null;
  image_alt: string | null;
  specialties: string[];
};

export type TestimonialRow = PublicationColumns & {
  id: string;
  quotation: string;
  attribution: string | null;
  publication_permission: string;
};

export type EditorialContentRow = PublicationColumns & {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  seo_title: string | null;
  seo_description: string | null;
};

type TableDefinition<Row> = {
  Row: Row;
  Insert: Partial<Row>;
  Update: Partial<Row>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      site_settings: TableDefinition<SiteSettingsRow>;
      services: TableDefinition<ServiceRow>;
      gallery_items: TableDefinition<GalleryItemRow>;
      team_members: TableDefinition<TeamMemberRow>;
      testimonials: TableDefinition<TestimonialRow>;
      editorial_content: TableDefinition<EditorialContentRow>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
