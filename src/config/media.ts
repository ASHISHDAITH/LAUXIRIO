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

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

type PhotoKey = "cut" | "colour" | "care" | "grooming" | "portrait" | "studio" | "bridal" | "texture" | "styling" | "colourDetail" | "groomingDetail" | "cutDetail";

const PHOTO_REFERENCES: Record<PhotoKey, {
  src: string;
  creator: string;
  sourceUrl: string;
  alt: string;
  acquiredAt: string;
}> = {
  cut: {
    src: "https://images.pexels.com/photos/9992816/pexels-photo-9992816.jpeg?cs=srgb&dl=pexels-instasky-9992816.jpg&fm=jpg",
    creator: "Alex Urezkov (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/a-man-having-a-haircut-9992816/",
    alt: "Illustrative stock photograph of a barber cutting a client's hair with scissors and comb.",
    acquiredAt: "2026-12-14",
  },
  colour: {
    src: "https://images.pexels.com/photos/29555677/pexels-photo-29555677.jpeg?auto=compress&cs=tinysrgb&w=1600",
    creator: "Doğan Alpaslan Demir (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/professional-hair-coloring-session-in-salon-29555677/",
    alt: "Illustrative stock photograph of a hairdresser applying colour with foils in a salon; not a Velvet service result.",
    acquiredAt: "2026-12-17",
  },
  care: {
    src: "https://images.pexels.com/photos/2504952/pexels-photo-2504952.jpeg?cs=srgb&dl=pexels-reneterp-2504952.jpg&fm=jpg",
    creator: "Rene Terp (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/woman-styling-hair-of-customer-2504952/",
    alt: "Illustrative stock photograph of a stylist arranging a client's hair during a finishing session.",
    acquiredAt: "2026-12-14",
  },
  grooming: {
    src: "https://images.pexels.com/photos/10024237/pexels-photo-10024237.jpeg?cs=srgb&dl=pexels-instasky-10024237.jpg&fm=jpg",
    creator: "Alex Urezkov (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/a-barber-drying-the-hair-of-a-customer-using-blow-dryer-10024237/",
    alt: "Illustrative stock photograph of a barber finishing a client's haircut.",
    acquiredAt: "2026-12-14",
  },
  portrait: {
    src: "https://images.pexels.com/photos/29991415/pexels-photo-29991415.jpeg?cs=srgb&dl=pexels-toni-29991415.jpg&fm=jpg",
    creator: "Antonio Friedemann (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/elegant-portrait-of-a-woman-with-long-dark-hair-29991415/",
    alt: "Illustrative editorial portrait of a woman with long dark hair; not a Velvet stylist, customer or client result.",
    acquiredAt: "2026-12-14",
  },
  studio: {
    src: "https://images.pexels.com/photos/7750130/pexels-photo-7750130.jpeg?auto=compress&cs=tinysrgb&w=1800",
    creator: "Max Vakhtbovych (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/wide-shot-of-a-hair-salon-7750130/",
    alt: "Illustrative stock photograph of a contemporary salon interior with leather seating and decorative lighting; not the Velvet Seawoods premises.",
    acquiredAt: "2026-12-17",
  },
  bridal: {
    src: "https://images.pexels.com/photos/37472879/pexels-photo-37472879.jpeg?auto=compress&cs=tinysrgb&w=1600",
    creator: "Alexander Mass (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/bride-getting-ready-with-elegant-hairdo-37472879/",
    alt: "Illustrative stock photograph of a bride's elegant updo in a salon setting; not Velvet client work.",
    acquiredAt: "2026-12-17",
  },
  texture: {
    src: "https://images.pexels.com/photos/7128583/pexels-photo-7128583.jpeg?auto=compress&cs=tinysrgb&w=1600",
    creator: "cottonbro studio (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/close-up-photo-of-hair-styling-7128583/",
    alt: "Illustrative stock photograph showing curly hair being styled from above; not a Velvet client result.",
    acquiredAt: "2026-12-17",
  },
  styling: {
    src: "https://images.pexels.com/photos/32894759/pexels-photo-32894759.jpeg?auto=compress&cs=tinysrgb&w=1600",
    creator: "Ayumi Photo (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/elegant-hairstyle-preparation-in-a-salon-setting-32894759/",
    alt: "Illustrative stock photograph of a stylist finishing a sleek updo; not a Velvet client result.",
    acquiredAt: "2026-12-17",
  },
  colourDetail: {
    src: "https://images.pexels.com/photos/29546551/pexels-photo-29546551.jpeg?auto=compress&cs=tinysrgb&w=1600",
    creator: "Doğan Alpaslan Demir (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/close-up-of-hair-coloring-process-in-salon-29546551/",
    alt: "Illustrative stock photograph of close-up hair colour application with foils; not a Velvet service result.",
    acquiredAt: "2026-12-17",
  },
  groomingDetail: {
    src: "https://images.pexels.com/photos/4625645/pexels-photo-4625645.jpeg?auto=compress&cs=tinysrgb&w=1600",
    creator: "Antoni Shkraba (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/a-man-doing-a-haircut-on-his-client-4625645/",
    alt: "Illustrative stock photograph of a barber trimming a client's beard in a barbershop; not a Velvet client result.",
    acquiredAt: "2026-12-17",
  },
  cutDetail: {
    src: "https://images.pexels.com/photos/9992818/pexels-photo-9992818.jpeg?auto=compress&cs=tinysrgb&w=1600",
    creator: "Alex Urezkov (Pexels contributor)",
    sourceUrl: "https://www.pexels.com/photo/a-man-having-a-haircut-in-a-barber-shop-9992818/",
    alt: "Illustrative stock photograph of a barber carefully trimming a client's hair in a modern salon.",
    acquiredAt: "2026-12-17",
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
    "gallery-editorial": "cutDetail",
    "gallery-colour": "colour",
    "gallery-colour-study": "colourDetail",
    "gallery-texture": "texture",
    "gallery-grooming": "grooming",
    "gallery-bridal": "bridal",
    "gallery-styling": "styling",
    "gallery-portrait": "portrait",
    "gallery-colour-study": "colour",
    "studio-detail": "styling",
    "gallery-grooming": "groomingDetail",
    "studio-interior": "studio",
  };
  return map[artwork] ?? "portrait";
}

/**
 * Uses licensed-platform stock photographs as replaceable editorial references.
 * They are not Velvet staff, clients, verified service results or the actual
 * Seawoods premises. All remain pending separate rights checks and owner review.
 */
function stockPhotoForPlacement(
  artwork: string,
  width: number,
  height: number,
  _alt: string,
  intendedPlacement: string[],
): MediaImage {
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
    acquisitionDate: photo.acquiredAt,
    intendedPlacement,
    status: "licensed-review-pending",
  };
}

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
    width: 1600,
    height: /hero-portrait/.test(artwork) ? 2000 : 1100,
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

export const media = {
  hero: {
    poster: stockPhotoForPlacement(
      "hero-poster",
      2400,
      1600,
      "Abstract editorial artwork of flowing antique gold and bronze linework across a deep obsidian colour field.",
      ["Homepage hero poster"],
    ),
    inset: stockPhotoForPlacement(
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
  story: stockPhotoForPlacement(
    "service-detail",
    1400,
    1100,
    "Abstract graphic study of a comb and scissors silhouette over faint drafting lines on a porcelain ground.",
    ["Homepage philosophy section"],
  ),
  services: {
    signatureCut: stockPhotoForPlacement(
      "gallery-editorial",
      1000,
      1250,
      "Abstract editorial artwork of flowing antique gold linework on obsidian.",
      ["Service menu: signature cut"],
    ),
    dimensionalColour: stockPhotoForPlacement(
      "gallery-colour",
      1000,
      1250,
      "Abstract colour-field artwork of soft overlapping bronze, antique gold and warm muted forms with grain.",
      ["Service menu: dimensional colour"],
    ),
    hairScalpRitual: stockPhotoForPlacement(
      "gallery-texture",
      1000,
      1250,
      "Abstract woven cross-hatch texture of intersecting bronze and obsidian lines on a warm muted ground.",
      ["Service menu: hair and scalp care"],
    ),
    grooming: stockPhotoForPlacement(
      "gallery-grooming",
      1000,
      1250,
      "Abstract architectural line study of vertical antique gold ranks on a bronze to obsidian field.",
      ["Service menu: grooming"],
    ),
    bridal: stockPhotoForPlacement(
      "gallery-bridal",
      1000,
      1250,
      "Abstract botanical ornament artwork of delicate bronze and antique gold branches on porcelain.",
      ["Service menu: bridal and occasion"],
    ),
    consultation: stockPhotoForPlacement(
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
      image: stockPhotoForPlacement(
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
      image: stockPhotoForPlacement(
        "gallery-colour",
        1000,
        1250,
        "Abstract colour-field artwork of soft overlapping bronze, antique gold and warm muted forms with grain.",
        ["Lookbook: colour", "Journal: dimensional colour preview"],
      ),
    },
    {
      id: "occasion-beauty",
      title: "Bridal styling reference",
      label: "Bridal",
      categories: ["Bridal", "Styling", "Editorial"],
      orientation: "portrait",
      image: stockPhotoForPlacement(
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
      image: stockPhotoForPlacement(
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
      image: stockPhotoForPlacement(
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
      image: stockPhotoForPlacement(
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
      categories: ["Editorial", "Styling"],
      orientation: "portrait",
      image: stockPhotoForPlacement(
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
      image: stockPhotoForPlacement(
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
      image: stockPhotoForPlacement(
        "artist-profile",
        900,
        1200,
        "Abstract portrait artwork of nested antique gold contour arches over an obsidian to bronze field.",
        ["Artists: hair artist placeholder"],
      ),
    },
    {
      id: "colour-artist",
      image: stockPhotoForPlacement(
        "artist-profile",
        900,
        1200,
        "Abstract portrait artwork of nested antique gold contour arches over an obsidian to bronze field.",
        ["Artists: colour artist placeholder"],
      ),
    },
    {
      id: "beauty-artist",
      image: stockPhotoForPlacement(
        "artist-profile",
        900,
        1200,
        "Abstract portrait artwork of nested antique gold contour arches over an obsidian to bronze field.",
        ["Artists: beauty and grooming placeholder"],
      ),
    },
  ],
  studio: {
    interior: stockPhotoForPlacement(
      "studio-interior",
      1600,
      1100,
      "Abstract architectural line study of bronze perspective lines and quiet rectangular volumes on porcelain.",
      ["Studio: interior concept"],
    ),
    detail: stockPhotoForPlacement(
      "studio-detail",
      1200,
      1400,
      "Abstract material-study artwork of soft bronze, antique gold and warm muted bands with fine diagonal hatching.",
      ["Studio: detail concept"],
    ),
    campaignInterior: stockPhotoForPlacement(
      "studio-interior",
      1800,
      1200,
      "Illustrative stock photograph of a contemporary salon interior; not the actual Velvet Salon and Spa premises.",
      ["Homepage studio atmosphere reference; replace with owner-approved premises photography"],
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
