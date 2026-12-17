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

const ACQUISITION_DATE = "2026-12-13";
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
type PhotoKey = "cut" | "colour" | "care" | "grooming" | "portrait";

const PHOTO_REFERENCES: Record<PhotoKey, {
  src: string;
  creator: string;
  sourceUrl: string;
  alt: string;
}> = {
  cut: {
    src: "https://images.pexels.com/photos/9992816/pexels-photo-9992816.jpeg?cs=srgb&dl=pexels-instasky-9992816.jpg&fm=jpg",
    creator: "Alex Urezkov (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/a-man-having-a-haircut-9992816/",
    alt: "Illustrative stock photograph of a barber cutting a client's hair with scissors and comb.",
  },
  colour: {
    src: "https://images.pexels.com/photos/29189919/pexels-photo-29189919.jpeg?cs=srgb&dl=pexels-sie7e-29189919.jpg&fm=jpg",
    creator: "SIE7E (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/professional-hair-styling-session-in-salon-29189919/",
    alt: "Illustrative stock photograph of a professional hair-colour application in a salon.",
  },
  care: {
    src: "https://images.pexels.com/photos/2504952/pexels-photo-2504952.jpeg?cs=srgb&dl=pexels-reneterp-2504952.jpg&fm=jpg",
    creator: "Rene Terp (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/woman-styling-hair-of-customer-2504952/",
    alt: "Illustrative stock photograph of a stylist arranging a client's hair during a finishing session.",
  },
  grooming: {
    src: "https://images.pexels.com/photos/10024237/pexels-photo-10024237.jpeg?cs=srgb&dl=pexels-instasky-10024237.jpg&fm=jpg",
    creator: "Alex Urezkov (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/a-barber-drying-the-hair-of-a-customer-using-blow-dryer-10024237/",
    alt: "Illustrative stock photograph of a barber finishing a client's haircut.",
  },
  portrait: {
    src: "https://images.pexels.com/photos/29991415/pexels-photo-29991415.jpeg?cs=srgb&dl=pexels-toni-29991415.jpg&fm=jpg",
    creator: "Toni (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/29991415/",
    alt: "Illustrative editorial portrait of a woman with long dark hair; not a Velvet stylist, customer or client result.",
  },
};

function artworkPhotoKey(artwork: string, placement: string): PhotoKey {
  if (artwork === "artist-profile") {
    const role = placement.toLowerCase();
    if (role.includes("colour")) return "colour";
    if (role.includes("beauty") || role.includes("grooming")) return "grooming";
    return "cut";
  }
  const map: Record<string, PhotoKey> = {
    "hero-poster": "portrait",
    "hero-inset": "care",
    "service-detail": "cut",
    "gallery-editorial": "cut",
    "gallery-colour": "colour",
    "gallery-texture": "care",
    "gallery-grooming": "grooming",
    "gallery-bridal": "portrait",
    "gallery-styling": "care",
    "gallery-portrait": "portrait",
    "gallery-colour-study": "colour",
    "studio-detail": "care",
  };
  return map[artwork] ?? "portrait";
}

/**
 * Uses the project's existing photographic campaign references instead of
 * generated SVG line-art. These are illustrative stock photographs, not Velvet
 * staff, clients, verified service results or images of the actual premises.
 * They remain in rights-review-pending status until separate release checks
 * and owner approval are recorded.
 */
function originalArtwork(
  artwork: string,
  width: number,
  height: number,
  _alt: string,
  intendedPlacement: string[],
): MediaImage {
  if (artwork === "studio-interior") {
    return generatedConceptArtwork(
      "studio-interior-concept",
      width,
      height,
      "AI-generated salon interior concept; not the actual Velvet Salon and Spa premises.",
      intendedPlacement,
    );
  }

  const photo = PHOTO_REFERENCES[artworkPhotoKey(artwork, intendedPlacement[0] ?? "")];
  return {
    id: `stock-${artwork}-${slugify(intendedPlacement[0] ?? artwork)}`,
    src: photo.src,
    alt: photo.alt,
    width,
    height,
    creator: photo.creator,
    sourceUrl: photo.sourceUrl,
    licenseUrl: "https://www.pexels.com/license/",
    thirdPartyRightsEvidence: [
      "Pexels source page identifies the image as free to use under the platform license.",
      "Separate model/property releases and endorsement review remain pending; the image is illustrative only.",
    ],
    acquisitionDate: "2026-12-14",
    intendedPlacement,
    status: "licensed-review-pending",
  };
}

/**
 * AI-generated editorial concepts are usable for design review, but are not
 * verified salon photography. Keep them unverified until the owner approves
 * their role and real business assets replace any factual premises/work claims.
 */
/**
 * Pexels stock images are temporary editorial placeholders. The Pexels page
 * labels them free to use, but separate model/property release evidence has not
 * been independently verified. Never describe them as Velvet staff, clients,
 * completed service results or the actual Seawoods premises.
 */
function pexelsArtwork(
  artwork: string,
  src: string,
  creator: string,
  sourceUrl: string,
  alt: string,
  intendedPlacement: string[],
): MediaImage {
  return {
    id: `pexels-${artwork}`,
    src,
    alt,
    width: null,
    height: null,
    creator,
    sourceUrl,
    licenseUrl: "https://www.pexels.com/license/",
    thirdPartyRightsEvidence: [
      "Pexels source page identifies the image as Free to use.",
      "Separate model/property release and endorsement review remain pending; use only as illustrative stock imagery.",
    ],
    acquisitionDate: "2026-12-14",
    intendedPlacement,
    status: "licensed-review-pending",
  };
}

/**
 * Registers an AI-generated visual concept. It is a replaceable art-direction
 * reference, not documentary photography of the salon or its premises.
 */
function generatedConceptArtwork(
  artwork: string,
  width: number,
  height: number,
  alt: string,
  intendedPlacement: string[],
): MediaImage {
  return {
    id: `ai-concept-${slugify(artwork)}`,
    src: `/media/campaign/${artwork}.jpg`,
    alt,
    width,
    height,
    creator: "OpenAI ImageGen",
    sourceUrl: `${REPOSITORY}/blob/feat/frontend-experience-refinement/public/media/campaign/${artwork}.webp`,
    licenseUrl: null,
    thirdPartyRightsEvidence: [
      "Generated specifically for this project; no competitor photograph or third-party image was used as a visual reference.",
      "AI-generated concept only; it does not depict the actual Velvet Salon and Spa premises.",
    ],
    acquisitionDate: "2026-12-16",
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
    campaignPortrait: pexelsArtwork(
      "hero-portrait-29991415",
      "https://images.pexels.com/photos/29991415/pexels-photo-29991415.jpeg?cs=srgb&dl=pexels-toni-29991415.jpg&fm=jpg",
      "Toni (Pexels contributor)",
      "https://images.pexels.com/photos/29991415/pexels-photo-29991415.jpeg?cs=srgb&dl=pexels-toni-29991415.jpg&fm=jpg",
      "Editorial portrait of a woman with long dark hair. Pexels stock photography; not a Velvet stylist, customer or client result.",
      ["Homepage hero portrait; illustrative stock only"],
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
      "studio-interior-concept",
      768,
      512,
      "AI-generated concept of an unbranded contemporary luxury salon interior; not the actual Velvet Salon and Spa premises.",
      ["Homepage studio atmosphere concept; replace with owner-approved premises photography"],
    ),
  },
  homepageServices: [
    pexelsArtwork(
      "signature-cut-9992816",
      "https://images.pexels.com/photos/9992816/pexels-photo-9992816.jpeg?cs=srgb&dl=pexels-instasky-9992816.jpg&fm=jpg",
      "Alex Urezkov (Pexels contributor)",
      "https://www.pexels.com/photo/a-man-having-a-haircut-9992816/",
      "Close-up of a barber cutting a man's hair with scissors and comb. Pexels stock image; not a Velvet client or completed service result.",
      ["Homepage service card: signature cut; illustrative stock only", "Services menu: signature cut; illustrative stock only"],
    ),
    pexelsArtwork(
      "dimensional-colour-29189919",
      "https://images.pexels.com/photos/29189919/pexels-photo-29189919.jpeg?cs=srgb&dl=pexels-sie7e-29189919.jpg&fm=jpg",
      "SIE7E (Pexels contributor)",
      "https://www.pexels.com/photo/professional-hair-styling-session-in-salon-29189919/",
      "Professional applying hair colour during a salon styling session. Pexels stock image; not a Velvet client or completed service result.",
      ["Homepage service card: dimensional colour; illustrative stock only", "Services menu: dimensional colour; illustrative stock only"],
    ),
    pexelsArtwork(
      "hair-care-2504952",
      "https://images.pexels.com/photos/2504952/pexels-photo-2504952.jpeg?cs=srgb&dl=pexels-reneterp-2504952.jpg&fm=jpg",
      "Rene Terp (Pexels contributor)",
      "https://www.pexels.com/photo/woman-styling-hair-of-customer-2504952/",
      "Stylist arranging a customer's hair during a finishing session. Pexels stock image; not a Velvet client or completed service result.",
      ["Homepage service card: hair and scalp care; illustrative stock only", "Services menu: hair and scalp care; illustrative stock only"],
    ),
    pexelsArtwork(
      "grooming-10024237",
      "https://images.pexels.com/photos/10024237/pexels-photo-10024237.jpeg?cs=srgb&dl=pexels-instasky-10024237.jpg&fm=jpg",
      "Alex Urezkov (Pexels contributor)",
      "https://www.pexels.com/photo/a-barber-drying-the-hair-of-a-customer-using-blow-dryer-10024237/",
      "Barber finishing a customer's hair in a barbershop. Pexels stock image; not a Velvet client or completed service result.",
      ["Homepage service card: grooming; illustrative stock only", "Services menu: grooming; illustrative stock only"],
    ),
  ],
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
