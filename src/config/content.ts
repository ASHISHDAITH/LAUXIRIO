import { media, type MediaImage } from "@/config/media";

/**
 * Client-safe content shapes (Phase 25).
 *
 * These describe the *shape* of publishable website content. The values that
 * reach a page come from `getSiteContent()` (Supabase, with these local
 * definitions as the fallback), but the shapes themselves live here so client
 * components can be typed without importing any server-only Supabase module.
 */
export type SiteService = {
  id: string;
  number: string;
  title: string;
  category: string;
  filters: readonly string[];
  description: string;
  image: MediaImage;
  /** Hair types or concerns the service is usually suited to. */
  suitedFor?: string;
  /** Topics customers commonly ask about; the salon confirms what it offers. */
  askAbout?: readonly string[];
  /** What happens before the service begins. */
  consultation?: string;
  /** Owner-approved starting price. `null` until the salon supplies one. */
  price?: string | null;
  /** Owner-confirmed duration. `null` until the salon supplies one. */
  duration?: string | null;
  /** Lookbook filter with related style references. */
  lookbookFilter?: string;
};

export type SiteGalleryItem = {
  id: string;
  title: string;
  label: string;
  categories: readonly string[];
  orientation: "portrait" | "landscape";
  image: MediaImage;
};

export type SiteArtist = {
  id: string;
  /** Verified artist name. Absent until the salon publishes a profile. */
  name?: string;
  role: string;
  specialties: string;
  /** Owner-approved biography. */
  bio?: string;
  image: MediaImage;
};


export const serviceFilters = [
  "All",
  "Haircuts",
  "Colour",
  "Texture",
  "Treatments",
  "Grooming",
  "Bridal",
] as const;

export type ServiceFilter = (typeof serviceFilters)[number];
export type JournalPublicationStatus = "draft" | "published";

export const services = [
  {
    id: "haircuts-styling",
    number: "01",
    title: "Haircuts & styling",
    category: "Haircuts",
    filters: ["Haircuts"],
    description:
      "Cuts and finishes shaped around your hair, face shape and how much time you spend styling each day.",
    image: media.services.haircuts,
    suitedFor: "All hair lengths and types, for every gender.",
    askAbout: ["Precision cuts and reshapes", "Layers, fringes and trims", "Blow-dry and finishing"],
    consultation: "Bring a reference photo if you have one. Your stylist agrees the shape with you before cutting.",
    price: null,
    duration: null,
    lookbookFilter: "Haircuts",
  },
  {
    id: "colour-highlights",
    number: "02",
    title: "Colour & highlights",
    category: "Colour",
    filters: ["Colour"],
    description:
      "From a single all-over shade to hand-painted dimension, planned around your base colour and upkeep.",
    image: media.services.colour,
    suitedFor: "Natural, previously coloured or lightened hair.",
    askAbout: ["All-over colour and root touch-ups", "Highlights and hand-painted dimension", "Gloss, toning and grey blending"],
    consultation: "A colour consultation comes first, with a patch or strand test where the salon advises one.",
    price: null,
    duration: null,
    lookbookFilter: "Colour",
  },
  {
    id: "texture-curls",
    number: "03",
    title: "Texture & curls",
    category: "Texture",
    filters: ["Texture"],
    description:
      "Care and cutting that works with your natural movement, whether you want more definition or a smoother finish.",
    image: media.services.texture,
    suitedFor: "Wavy, curly and coily hair, or hair you would like to smooth.",
    askAbout: ["Curl-aware cutting", "Definition and frizz control", "Smoothing options"],
    consultation: "Arrive with your hair in its natural state if you can, so the stylist sees how it moves.",
    price: null,
    duration: null,
    lookbookFilter: "Curls & texture",
  },
  {
    id: "treatments-scalp",
    number: "04",
    title: "Treatments & scalp care",
    category: "Treatments",
    filters: ["Treatments"],
    description:
      "Restorative hair treatments and scalp-focused care, chosen for your hair's condition after a short assessment.",
    image: media.services.care,
    suitedFor: "Dry, damaged or chemically treated hair and sensitive scalps.",
    askAbout: ["Hydration and repair treatments", "Scalp cleansing and comfort", "Care routines between visits"],
    consultation: "Mention any scalp sensitivity or recent treatments so the right products are chosen.",
    price: null,
    duration: null,
  },
  {
    id: "grooming-barbering",
    number: "05",
    title: "Grooming & barbering",
    category: "Grooming",
    filters: ["Grooming", "Haircuts"],
    description:
      "Sharp, considered cuts and beard work, from classic tapers to textured crops.",
    image: media.services.grooming,
    suitedFor: "Short to mid-length hair and beards of every shape.",
    askAbout: ["Cuts, fades and tapers", "Beard shaping and detailing", "Tidy-ups between cuts"],
    consultation: "Tell your barber how you wear it day to day and how often you like to come back.",
    price: null,
    duration: null,
    lookbookFilter: "Grooming",
  },
  {
    id: "bridal-occasions",
    number: "06",
    title: "Bridal & occasions",
    category: "Bridal",
    filters: ["Bridal"],
    description:
      "Hair for weddings, receptions and celebrations, planned ahead so the look lasts all day.",
    image: media.services.bridal,
    suitedFor: "Brides, grooms, wedding parties and special events.",
    askAbout: ["Bridal hair and trials", "Event and party styling", "Group appointments for the wedding party"],
    consultation: "Enquire early. Trial and on-the-day timings are agreed directly with the salon.",
    price: null,
    duration: null,
    lookbookFilter: "Bridal",
  },
  {
    id: "consultation",
    number: "07",
    title: "Personal consultation",
    category: "Haircuts",
    filters: ["Haircuts", "Colour", "Texture"],
    description:
      "Not sure what to book? Talk it through with a stylist and leave with a clear plan.",
    image: media.services.consultation,
    suitedFor: "Anyone planning a bigger change or a first visit.",
    askAbout: ["Choosing between cut and colour options", "Upkeep and budget planning", "A plan for growing out or changing direction"],
    consultation: "Share photos of looks you like and your hair history.",
    price: null,
    duration: null,
  },
] satisfies Array<SiteService & {
  category: Exclude<ServiceFilter, "All">;
  filters: Exclude<ServiceFilter, "All">[];
}>;

export type Service = (typeof services)[number];

export const artistProfiles: readonly SiteArtist[] = [
  {
    id: "hair-artist",
    role: "Hair artist",
    specialties: "Cutting · Styling · Texture",
    image: media.artists[0].image,
  },
  {
    id: "colour-artist",
    role: "Colour artist",
    specialties: "Colour · Highlights · Toning",
    image: media.artists[1].image,
  },
  {
    id: "grooming-artist",
    role: "Grooming & bridal artist",
    specialties: "Barbering · Bridal · Occasion styling",
    image: media.artists[2].image,
  },
];

export const journalArticles = [
  {
    slug: "a-guide-to-dimensional-colour",
    title: "A guide to dimensional colour",
    publicationStatus: "draft" as JournalPublicationStatus,
    category: "Colour",
    excerpt:
      "A useful starting point for discussing tone, placement and the upkeep you are comfortable with.",
    image: media.gallery[2].image,
    sections: [
      {
        heading: "Begin with the brief",
        paragraphs: [
          "Before choosing a colour service, collect a few references that help explain the mood you have in mind. Include what you like about each one, as well as anything you would prefer to avoid.",
          "A consultation is the place to discuss your current hair, your routine and the options available. The final service, timing and price should be confirmed by the salon before an appointment is arranged.",
        ],
      },
      {
        heading: "Make upkeep part of the decision",
        paragraphs: [
          "Ask how the proposed result may fit into your regular routine. A clear conversation about maintenance helps you choose a direction that feels realistic for you.",
        ],
      },
    ],
  },
  {
    slug: "make-a-precision-cut-your-own",
    title: "Make a precision cut your own",
    publicationStatus: "draft" as JournalPublicationStatus,
    category: "Haircuts",
    excerpt:
      "A few prompts to help turn references and everyday preferences into a more personal consultation.",
    image: media.gallery[0].image,
    sections: [
      {
        heading: "Bring context, not only a picture",
        paragraphs: [
          "Reference images can start a conversation, but your preferred length, styling habits and the amount of time you want to spend getting ready matter too. Share what works for you on an ordinary day.",
          "If there are details you want to keep or change, say so at the start. Your artist can discuss what is possible and agree the plan with you before beginning.",
        ],
      },
      {
        heading: "Leave with a clear routine",
        paragraphs: [
          "Before you go, ask the artist to walk through the finish and any suggested upkeep. The aim is to leave with a result and routine you understand.",
        ],
      },
    ],
  },
  {
    slug: "a-considered-approach-to-texture",
    title: "A considered approach to texture",
    publicationStatus: "draft" as JournalPublicationStatus,
    category: "Texture",
    excerpt:
      "How to share the way your hair moves, the finish you enjoy and the routine you want to maintain.",
    image: media.gallery[4].image,
    sections: [
      {
        heading: "Describe your usual routine",
        paragraphs: [
          "The way you wear your hair day to day is useful context for a service conversation. Explain how you usually style it, what you enjoy about its natural movement and what you would like to feel different.",
          "Photos taken on different days can help show the range of finishes you wear. They are conversation starters rather than a promise of an identical result.",
        ],
      },
      {
        heading: "Agree the finish together",
        paragraphs: [
          "Ask which options fit your preferences and how each one may be maintained. Your artist should confirm the proposed service and any practical details with you before proceeding.",
        ],
      },
    ],
  },
] as const;

export type JournalArticle = (typeof journalArticles)[number];

export function getJournalReadingTime(article: JournalArticle): number {
  const text = [
    article.title,
    article.excerpt,
    ...article.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
  ].join(" ");
  const wordCount = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / 200));
}

/**
 * Locally verified fallbacks, shaped as `SiteService` / `SiteGalleryItem` /
 * `SiteArtist`. `getSiteContent()` returns these whenever the client-owned
 * Supabase project has no published rows (or is not configured/reachable), so
 * the site always renders owned, approved content rather than an empty page.
 */
export const siteServicesFallback: readonly SiteService[] = services;
export const siteGalleryFallback: readonly SiteGalleryItem[] = media.gallery;
export const siteArtistsFallback: readonly SiteArtist[] = artistProfiles;
