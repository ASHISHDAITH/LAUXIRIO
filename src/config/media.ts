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
const ACQUISITION_DATE = "2026-12-14";
const OWNERSHIP_EVIDENCE = [
  "Original project-owned SVG illustration generated in this repository (scripts/generate-salon-illustrations.mjs). No third-party source, real person, client result or actual premises is depicted.",
];
// There is no third-party source or license for these illustrations: they are
// authored in this repository. `scripts/audit-media.mjs` requires an approved
// asset to record a source page and a license/ownership record, so both point
// at the project's own first-party files rather than any external rights holder.
const REPOSITORY = "https://github.com/ASHISHDAITH/LAUXIRIO";
const OWNERSHIP_RECORD_URL = `${REPOSITORY}/blob/main/ASSET_REGISTER.md`;

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

/**
 * Registers one of the project's own salon illustrations (public/media/illustrations/)
 * as approved media. They stand in for owner photography and are always
 * labelled as illustrations wherever they appear.
 */
function illustration(
  file: string,
  width: number,
  height: number,
  alt: string,
  intendedPlacement: string[],
): MediaImage {
  return {
    id: `illustration-${file}-${slugify(intendedPlacement[0])}`,
    src: `/media/illustrations/${file}.svg`,
    alt,
    width,
    height,
    creator: OWNER,
    sourceUrl: `${REPOSITORY}/blob/main/public/media/illustrations/${file}.svg`,
    licenseUrl: OWNERSHIP_RECORD_URL,
    thirdPartyRightsEvidence: [...OWNERSHIP_EVIDENCE],
    acquisitionDate: ACQUISITION_DATE,
    intendedPlacement,
    status: "approved-owned",
  };
}

const PORTRAIT = [1000, 1250] as const;

function style(file: string, alt: string, placement: string) {
  return illustration(file, PORTRAIT[0], PORTRAIT[1], alt, [placement]);
}

export const media = {
  hero: illustration(
    "salon-interior",
    1600,
    1200,
    "Illustration of a salon interior with three arched mirrors, blush leather styling chairs and warm pendant lights. Not a photograph of the Velvet premises.",
    ["Homepage hero"],
  ),
  studio: {
    interior: illustration(
      "salon-interior",
      1600,
      1200,
      "Illustration of a salon floor with arched mirrors, styling chairs, a product trolley and a plant. Not a photograph of the Velvet premises.",
      ["Studio and inner-page hero: salon interior"],
    ),
    station: illustration(
      "salon-station",
      PORTRAIT[0],
      PORTRAIT[1],
      "Illustration of a styling station: an arched mirror, a styling chair and scissors and a comb on the console.",
      ["Studio: styling station"],
    ),
    wash: illustration(
      "salon-wash",
      PORTRAIT[0],
      PORTRAIT[1],
      "Illustration of a wash area with a porcelain basin, a reclining chair and rolled towels on a shelf.",
      ["Studio: wash area"],
    ),
    reception: illustration(
      "salon-reception",
      PORTRAIT[0],
      PORTRAIT[1],
      "Illustration of a reception desk with a fluted front, twin pendant lights and an arched wall carrying the Velvet monogram.",
      ["Studio: reception"],
    ),
  },
  services: {
    haircuts: style("service-cut", "Illustration of salon scissors, a cutting comb and a lock of hair.", "Service menu: haircuts and styling"),
    colour: style("service-colour", "Illustration of a colour bowl and tint brush, foils with highlights and a fan of hair-colour swatches.", "Service menu: colour and highlights"),
    texture: style("service-texture", "Illustration of defined curls hanging from a clip beside a wide-tooth comb.", "Service menu: texture and curls"),
    care: style("service-care", "Illustration of hair and scalp care bottles, a jar, a rolled towel and droplets.", "Service menu: treatments and scalp care"),
    grooming: style("service-grooming", "Illustration of hair clippers, a straight razor and a beard brush.", "Service menu: grooming and barbering"),
    bridal: style("service-bridal", "Illustration of a floral bridal hair comb, hair pins and a hand mirror.", "Service menu: bridal and occasions"),
    consultation: style("service-consultation", "Illustration of a consultation notebook with a pen beside a fan of hair-colour swatches.", "Service menu: personal consultation"),
  },
  gallery: [
    { id: "precision-bob", title: "Precision bob", label: "Haircuts", categories: ["Haircuts", "Styling"], orientation: "portrait",
      image: style("style-precision-bob", "Illustrated style reference: a blunt, jaw-length precision bob seen from behind.", "Lookbook: precision bob") },
    { id: "long-layers", title: "Long soft layers", label: "Haircuts", categories: ["Haircuts", "Styling"], orientation: "portrait",
      image: style("style-long-layers", "Illustrated style reference: long hair cut with soft, feathered layers, seen from behind.", "Lookbook: long layers") },
    { id: "hand-painted-highlights", title: "Hand-painted highlights", label: "Highlights", categories: ["Highlights", "Colour"], orientation: "portrait",
      image: style("style-highlights", "Illustrated style reference: long brunette hair with golden hand-painted highlights, seen from behind.", "Lookbook: highlights") },
    { id: "copper-waves", title: "Copper colour, soft waves", label: "Colour", categories: ["Colour", "Styling"], orientation: "portrait",
      image: style("style-copper-waves", "Illustrated style reference: rich copper colour finished with soft waves, seen from behind.", "Lookbook: copper colour") },
    { id: "defined-curls", title: "Defined curls", label: "Curls & texture", categories: ["Curls & texture"], orientation: "portrait",
      image: style("style-defined-curls", "Illustrated style reference: a full, rounded shape of defined curls, seen from behind.", "Lookbook: curls and texture") },
    { id: "volume-blow-dry", title: "Volume blow-dry", label: "Styling", categories: ["Styling"], orientation: "portrait",
      image: style("style-blow-dry", "Illustrated style reference: a bouncy blow-dry with volume and flicked ends, seen from behind.", "Lookbook: blow-dry styling") },
    { id: "bridal-updo", title: "Low bridal updo", label: "Bridal", categories: ["Bridal", "Styling"], orientation: "portrait",
      image: style("style-bridal-updo", "Illustrated style reference: a low bridal bun dressed with small white flowers, seen from behind.", "Lookbook: bridal updo") },
    { id: "textured-crop", title: "Textured crop, skin fade", label: "Grooming", categories: ["Grooming", "Haircuts"], orientation: "portrait",
      image: style("style-textured-crop", "Illustrated style reference: a short textured crop blending into a skin fade at the nape, seen from behind.", "Lookbook: textured crop") },
    { id: "side-part-taper", title: "Side-parted taper", label: "Grooming", categories: ["Grooming", "Haircuts"], orientation: "portrait",
      image: style("style-classic-taper", "Illustrated style reference: a classic side-parted cut with a tapered nape, seen from behind.", "Lookbook: classic taper") },
  ],
  artists: [
    { id: "hair-artist", image: style("artist-hair", "Illustrated placeholder: an empty styling station set with scissors and a comb. No artist is pictured.", "Artists: hair artist placeholder") },
    { id: "colour-artist", image: style("artist-colour", "Illustrated placeholder: an empty styling station set with a colour bowl and brush. No artist is pictured.", "Artists: colour artist placeholder") },
    { id: "grooming-artist", image: style("artist-grooming", "Illustrated placeholder: an empty styling station set with clippers and a razor. No artist is pictured.", "Artists: grooming and bridal artist placeholder") },
  ],
} as const;

export const galleryFilters = [
  "All",
  "Haircuts",
  "Colour",
  "Highlights",
  "Curls & texture",
  "Styling",
  "Bridal",
  "Grooming",
] as const;
