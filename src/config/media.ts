export type MediaStatus =
  | "approved-owned"
  | "approved-licensed"
  | "licensed-review-pending"
  | "unverified-placeholder";

export type MediaImage = {
  id: string;
  src: string;
  alt: string;
  width: number | null;
  height: number | null;
  creator: string | null;
  sourceUrl: string | null;
  licenseUrl: string | null;
  thirdPartyRightsEvidence: string[] | null;
  acquisitionDate: string | null;
  intendedPlacement: string[];
  status: MediaStatus;
};

const OWNER = "Velvet Salon and Spa";
const ACQUISITION_DATE = "2026-12-13";
const OWNERSHIP_EVIDENCE = [
  "Original project-owned SVG artwork created in this repository (scripts/generate-original-media.mjs)",
];
// There is no third-party source or license for this artwork: it is authored in
// this repository. `scripts/audit-media.mjs` requires an approved asset to
// record a source page and a license/ownership record, so both point at the
// project's own first-party files rather than any external rights holder.
const REPOSITORY = "https://github.com/ASHISHDAITH/LAUXIRIO";
const OWNERSHIP_RECORD_URL = `${REPOSITORY}/blob/main/ASSET_REGISTER.md`;

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

/**
 * Registers one of the project's own generated SVG artworks as approved media.
 * These are first-party files under public/media/original/ with no third-party
 * rights holder.
 */
function originalArtwork(
  artwork: string,
  width: number,
  height: number,
  alt: string,
  intendedPlacement: string[],
): MediaImage {
  return {
    id: `original-${artwork}-${slugify(intendedPlacement[0])}`,
    src: `/media/original/${artwork}.svg`,
    alt,
    width,
    height,
    creator: OWNER,
    sourceUrl: `${REPOSITORY}/blob/main/public/media/original/${artwork}.svg`,
    licenseUrl: OWNERSHIP_RECORD_URL,
    thirdPartyRightsEvidence: [...OWNERSHIP_EVIDENCE],
    acquisitionDate: ACQUISITION_DATE,
    intendedPlacement,
    status: "approved-owned",
  };
}


/**
 * AI-generated editorial concepts are usable for design review, but are not
 * verified salon photography. Keep them unverified until the owner approves
 * their role and real business assets replace any factual premises/work claims.
 */
function generatedConceptArtwork(
  artwork: string,
  width: number,
  height: number,
  alt: string,
  intendedPlacement: string[],
): MediaImage {
  return {
    id: `generated-concept-${artwork}`,
    src: `/media/campaign/${artwork}.webp`,
    alt,
    width,
    height,
    creator: "OpenAI ImageGen",
    sourceUrl: null,
    licenseUrl: null,
    thirdPartyRightsEvidence: null,
    acquisitionDate: "2026-12-14",
    intendedPlacement,
    status: "unverified-placeholder",
  };
}

export const media = {
  hero: {
    poster: originalArtwork(
      "hero-poster",
      2400,
      1600,
      "Abstract editorial artwork of flowing antique gold and bronze linework across a deep obsidian colour field.",
      ["Homepage hero poster"],
    ),
    inset: originalArtwork(
      "hero-inset",
      1100,
      1400,
      "Abstract portrait artwork of dense flowing bronze strands descending across an obsidian colour field.",
      ["Homepage secondary editorial image"],
    ),
    campaignPortrait: generatedConceptArtwork(
      "hero-model",
      640,
      800,
      "AI-generated editorial beauty portrait concept with long dark hair. This is not a Velvet staff member or client.",
      ["Homepage campaign portrait concept; not salon staff or client work"],
    ),
  },
  story: originalArtwork(
    "service-detail",
    1400,
    1100,
    "Abstract graphic study of a comb and scissors silhouette over faint drafting lines on a porcelain ground.",
    ["Homepage philosophy section"],
  ),
  services: {
    signatureCut: originalArtwork(
      "gallery-editorial",
      1000,
      1250,
      "Abstract editorial artwork of flowing antique gold linework on obsidian.",
      ["Service menu: signature cut"],
    ),
    dimensionalColour: originalArtwork(
      "gallery-colour",
      1000,
      1250,
      "Abstract colour-field artwork of soft overlapping bronze, antique gold and warm muted forms with grain.",
      ["Service menu: dimensional colour"],
    ),
    hairScalpRitual: originalArtwork(
      "gallery-texture",
      1000,
      1250,
      "Abstract woven cross-hatch texture of intersecting bronze and obsidian lines on a warm muted ground.",
      ["Service menu: hair and scalp care"],
    ),
    grooming: originalArtwork(
      "gallery-grooming",
      1000,
      1250,
      "Abstract architectural line study of vertical antique gold ranks on a bronze to obsidian field.",
      ["Service menu: grooming"],
    ),
    bridal: originalArtwork(
      "gallery-bridal",
      1000,
      1250,
      "Abstract botanical ornament artwork of delicate bronze and antique gold branches on porcelain.",
      ["Service menu: bridal and occasion"],
    ),
    consultation: originalArtwork(
      "gallery-styling",
      1200,
      850,
      "Abstract landscape artwork of sweeping antique gold linework across an obsidian to bronze field.",
      ["Service menu: consultation"],
    ),
  },
  gallery: [
    {
      id: "editorial-cut",
      title: "Editorial cut",
      label: "Haircuts",
      categories: ["Haircuts", "Styling", "Editorial"],
      orientation: "portrait",
      image: originalArtwork(
        "gallery-editorial",
        1000,
        1250,
        "Abstract editorial artwork of flowing antique gold linework on obsidian.",
        ["Lookbook: haircuts and styling", "Journal: precision cut preview"],
      ),
    },
    {
      id: "soft-dimension",
      title: "Colour in progress",
      label: "Colour",
      categories: ["Colour", "Editorial"],
      orientation: "portrait",
      image: originalArtwork(
        "gallery-colour",
        1000,
        1250,
        "Abstract colour-field artwork of soft overlapping bronze, antique gold and warm muted forms with grain.",
        ["Lookbook: colour", "Journal: dimensional colour preview"],
      ),
    },
    {
      id: "occasion-beauty",
      title: "Occasion beauty",
      label: "Bridal",
      categories: ["Bridal", "Styling", "Editorial"],
      orientation: "portrait",
      image: originalArtwork(
        "gallery-bridal",
        1000,
        1250,
        "Abstract botanical ornament artwork of delicate bronze and antique gold branches on porcelain.",
        ["Lookbook: bridal and occasion styling"],
      ),
    },
    {
      id: "modern-grooming",
      title: "Modern grooming",
      label: "Grooming",
      categories: ["Grooming", "Haircuts"],
      orientation: "portrait",
      image: originalArtwork(
        "gallery-grooming",
        1000,
        1250,
        "Abstract architectural line study of vertical antique gold ranks on a bronze to obsidian field.",
        ["Lookbook: grooming"],
      ),
    },
    {
      id: "texture-study",
      title: "Texture study",
      label: "Texture",
      categories: ["Texture", "Styling", "Editorial"],
      orientation: "portrait",
      image: originalArtwork(
        "gallery-texture",
        1000,
        1250,
        "Abstract woven cross-hatch texture of intersecting bronze and obsidian lines on a warm muted ground.",
        ["Lookbook: texture"],
      ),
    },
    {
      id: "styling-study",
      title: "Styling study",
      label: "Styling",
      categories: ["Styling", "Editorial"],
      orientation: "landscape",
      image: originalArtwork(
        "gallery-styling",
        1200,
        850,
        "Abstract landscape artwork of sweeping antique gold linework across an obsidian to bronze field.",
        ["Lookbook: editorial styling"],
      ),
    },
    {
      id: "beauty-portrait",
      title: "Beauty portrait",
      label: "Editorial",
      categories: ["Editorial", "Bridal"],
      orientation: "portrait",
      image: originalArtwork(
        "gallery-portrait",
        1000,
        1250,
        "Abstract contour study of nested bronze and antique gold arches suggesting a form on a porcelain ground.",
        ["Lookbook: beauty editorial"],
      ),
    },
    {
      id: "colour-study",
      title: "Colour study",
      label: "Colour",
      categories: ["Colour", "Styling"],
      orientation: "portrait",
      image: originalArtwork(
        "gallery-colour-study",
        1000,
        1250,
        "Abstract layered colour bands of bronze, antique gold and warm muted tones with grain on obsidian.",
        ["Lookbook: colour study"],
      ),
    },
  ],
  artists: [
    {
      id: "hair-artist",
      image: originalArtwork(
        "artist-profile",
        900,
        1200,
        "Abstract portrait artwork of nested antique gold contour arches over an obsidian to bronze field.",
        ["Artists: hair artist placeholder"],
      ),
    },
    {
      id: "colour-artist",
      image: originalArtwork(
        "artist-profile",
        900,
        1200,
        "Abstract portrait artwork of nested antique gold contour arches over an obsidian to bronze field.",
        ["Artists: colour artist placeholder"],
      ),
    },
    {
      id: "beauty-artist",
      image: originalArtwork(
        "artist-profile",
        900,
        1200,
        "Abstract portrait artwork of nested antique gold contour arches over an obsidian to bronze field.",
        ["Artists: beauty and grooming placeholder"],
      ),
    },
  ],
  studio: {
    interior: originalArtwork(
      "studio-interior",
      1600,
      1100,
      "Abstract architectural line study of bronze perspective lines and quiet rectangular volumes on porcelain.",
      ["Studio: interior concept"],
    ),
    detail: originalArtwork(
      "studio-detail",
      1200,
      1400,
      "Abstract material-study artwork of soft bronze, antique gold and warm muted bands with fine diagonal hatching.",
      ["Studio: detail concept"],
    ),
    campaignInterior: generatedConceptArtwork(
      "interior-concept",
      800,
      500,
      "AI-generated contemporary salon interior concept. It does not depict the actual Velvet Salon and Spa premises.",
      ["Homepage studio concept; not actual premises"],
    ),
  },
} as const;

export const galleryFilters = [
  "All",
  "Haircuts",
  "Styling",
  "Colour",
  "Texture",
  "Grooming",
  "Bridal",
  "Editorial",
] as const;
