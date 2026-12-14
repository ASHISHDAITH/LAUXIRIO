// scripts/generate-original-media.mjs
//
// Generates the original, project-owned SVG artwork used across the public
// Velvet Salon and Spa website. Everything here is procedural and dependency
// free: no third-party assets, no identifiable people, no photographic claims.
// It only uses the brand palette and writes deterministic files to
// public/media/original/.
//
// Run with:  node scripts/generate-original-media.mjs
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.resolve(scriptDir, "..", "public", "media", "original");

// Brand palette — the only colours used anywhere in these artworks.
const C = {
  obsidian: "#11110f",
  porcelain: "#f4efe7",
  bronze: "#9c8061",
  gold: "#c8a878",
  muted: "#cfc7bb",
};

function makeRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const num = (value) => Math.round(value * 100) / 100;

function gradient(id, stops, x1 = "0%", y1 = "0%", x2 = "100%", y2 = "100%") {
  const children = stops
    .map(([offset, color, opacity = 1]) =>
      `<stop offset="${offset}" stop-color="${color}" stop-opacity="${num(opacity)}"/>`)
    .join("");
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${children}</linearGradient>`;
}

function radial(id, stops, cx = "50%", cy = "50%", r = "60%") {
  const children = stops
    .map(([offset, color, opacity = 1]) =>
      `<stop offset="${offset}" stop-color="${color}" stop-opacity="${num(opacity)}"/>`)
    .join("");
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${children}</radialGradient>`;
}

const GRAIN = `<filter id="grain" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>`;
const SOFT = `<filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="48"/>
    </filter>`;

const grain = (w, h, opacity = 0.09) =>
  `<rect width="${w}" height="${h}" filter="url(#grain)" opacity="${opacity}"/>`;

// A system of flowing strands (used for "hair line work" motifs).
function strandField({ w, h, seed, count, color, strokeWidth, drift, opacity }) {
  const random = makeRandom(seed);
  const paths = [];
  for (let i = 0; i < count; i += 1) {
    const base = ((i + 0.5) / count) * w;
    const startX = base + (random() - 0.5) * drift * 0.5;
    const c1x = base + (random() - 0.5) * drift;
    const c2x = base + (random() - 0.5) * drift;
    const endX = base + (random() - 0.5) * drift * 0.6;
    const c1y = h * (0.24 + random() * 0.16);
    const c2y = h * (0.6 + random() * 0.16);
    paths.push(
      `<path d="M ${num(startX)} ${num(-h * 0.04)} C ${num(c1x)} ${num(c1y)}, ${num(c2x)} ${num(c2y)}, ${num(endX)} ${num(h * 1.04)}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" opacity="${num(opacity)}"/>`,
    );
  }
  return paths.join("\n      ");
}

// Evenly spaced parallel lines in a diagonal or vertical direction.
function parallelLines({ w, h, step, direction, color, strokeWidth, opacity }) {
  const lines = [];
  const run = w + h;
  if (direction === "down") {
    for (let x = -h; x <= run; x += step) {
      lines.push(`<line x1="${num(x)}" y1="0" x2="${num(x + h)}" y2="${num(h)}" stroke="${color}" stroke-width="${strokeWidth}" opacity="${num(opacity)}"/>`);
    }
  } else if (direction === "up") {
    for (let x = 0; x <= run; x += step) {
      lines.push(`<line x1="${num(x)}" y1="0" x2="${num(x - h)}" y2="${num(h)}" stroke="${color}" stroke-width="${strokeWidth}" opacity="${num(opacity)}"/>`);
    }
  } else {
    for (let x = 0; x <= w; x += step) {
      lines.push(`<line x1="${num(x)}" y1="0" x2="${num(x)}" y2="${num(h)}" stroke="${color}" stroke-width="${strokeWidth}" opacity="${num(opacity)}"/>`);
    }
  }
  return lines.join("\n      ");
}

// Radial "architectural perspective" study around a vanishing point.
function perspectiveLines({ w, h, vanishX, vanishY, rays, color, strokeWidth, opacity }) {
  const vx = w * vanishX;
  const vy = h * vanishY;
  const radius = Math.hypot(w, h) * 1.2;
  const lines = [];
  for (let i = 0; i < rays; i += 1) {
    const angle = (Math.PI * 2 * i) / rays;
    lines.push(
      `<line x1="${num(vx)}" y1="${num(vy)}" x2="${num(vx + Math.cos(angle) * radius)}" y2="${num(vy + Math.sin(angle) * radius)}" stroke="${color}" stroke-width="${strokeWidth}" opacity="${num(opacity)}"/>`,
    );
  }
  return lines.join("\n      ");
}

function cubicAt(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3;
}

// Delicate botanical branch ornament.
function botanical({ w, h, seed, stem, leaf }) {
  const random = makeRandom(seed);
  const sx = w * 0.5;
  const x1 = sx - w * 0.12;
  const x2 = sx + w * 0.12;
  const y0 = h * 0.94;
  const y1 = h * 0.64;
  const y2 = h * 0.38;
  const y3 = h * 0.12;
  const parts = [`<path d="M ${num(sx)} ${num(y0)} C ${num(x1)} ${num(y1 - h * 0.06)}, ${num(x2)} ${num(y2)}, ${num(sx)} ${num(y3)}" fill="none" stroke="${stem}" stroke-width="6" stroke-linecap="round" opacity="0.85"/>`];
  const leaves = 10;
  for (let i = 0; i < leaves; i += 1) {
    const t = 0.14 + (i / leaves) * 0.74;
    const px = cubicAt(sx, x1, x2, sx, t);
    const py = cubicAt(y0, y1, y2, y3, t);
    const side = i % 2 === 0 ? 1 : -1;
    const rx = (0.07 + random() * 0.05) * w;
    const ry = (0.028 + random() * 0.02) * h;
    const cx = px + side * rx * 1.15;
    parts.push(
      `<ellipse cx="${num(cx)}" cy="${num(py)}" rx="${num(rx)}" ry="${num(ry)}" fill="${leaf}" opacity="${num(0.42 + random() * 0.38)}" transform="rotate(${side * 26} ${num(cx)} ${num(py)})"/>`,
    );
  }
  return parts.join("\n      ");
}

// Abstract portrait "bust" built from nested contour arches.
function contourBust({ w, h, lines, color, strokeWidth, opacity }) {
  const cx = w * 0.5;
  const parts = [];
  for (let i = 0; i < lines; i += 1) {
    const k = i / (lines - 1);
    const half = w * (0.16 + k * 0.3);
    const top = h * (0.2 + k * 0.06);
    const shoulder = h * (0.7 + k * 0.012);
    parts.push(
      `<path d="M ${num(cx - half)} ${num(shoulder)} C ${num(cx - half)} ${num(top)}, ${num(cx + half)} ${num(top)}, ${num(cx + half)} ${num(shoulder)}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" opacity="${num(opacity)}"/>`,
    );
  }
  const base = h * 0.72;
  const spread = w * 0.48;
  parts.push(
    `<path d="M ${num(cx - spread)} ${num(base)} C ${num(cx - spread * 0.4)} ${num(base - h * 0.08)}, ${num(cx + spread * 0.4)} ${num(base - h * 0.08)}, ${num(cx + spread)} ${num(base)}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" opacity="${num(opacity)}"/>`,
  );
  return parts.join("\n      ");
}

function softBlobs({ w, h, seed, colors }) {
  const random = makeRandom(seed);
  const parts = [];
  for (const color of colors) {
    const cx = random() * w;
    const cy = random() * h;
    const r = (0.28 + random() * 0.28) * Math.max(w, h);
    parts.push(`<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}" fill="${color}" opacity="0.5"/>`);
  }
  return parts.join("\n      ");
}

// ---- Individual artworks -------------------------------------------------

function heroPoster(w, h) {
  return {
    defs: `${gradient("bg", [[0, C.obsidian], [1, C.bronze]], "0%", "0%", "70%", "100%")}${radial("glow", [[0, C.gold, 0.5], [1, C.gold, 0]], "68%", "34%", "62%")}${GRAIN}`,
    background: C.obsidian,
    body: `<rect width="${w}" height="${h}" fill="url(#bg)" opacity="0.92"/>
      <rect width="${w}" height="${h}" fill="url(#glow)"/>
      ${strandField({ w, h, seed: 71, count: 84, color: C.gold, strokeWidth: 2.4, drift: 180, opacity: 0.5 })}
      ${strandField({ w, h, seed: 19, count: 40, color: C.porcelain, strokeWidth: 1.4, drift: 120, opacity: 0.22 })}
      ${grain(w, h, 0.1)}`,
  };
}

function heroInset(w, h) {
  return {
    defs: `${gradient("bg", [[0, C.obsidian], [0.6, C.obsidian], [1, C.bronze]], "0%", "0%", "0%", "100%")}${GRAIN}`,
    background: C.obsidian,
    body: `<rect width="${w}" height="${h}" fill="url(#bg)"/>
      ${strandField({ w, h, seed: 3, count: 46, color: C.bronze, strokeWidth: 3, drift: 140, opacity: 0.55 })}
      ${strandField({ w, h, seed: 88, count: 18, color: C.gold, strokeWidth: 2, drift: 90, opacity: 0.6 })}
      ${grain(w, h, 0.1)}`,
  };
}

function serviceDetail(w, h) {
  // Abstract scissor-and-comb silhouette over a faint drafting grid.
  const teeth = [];
  const combY = h * 0.2;
  const combX = w * 0.1;
  const combW = w * 0.36;
  for (let i = 0; i <= 12; i += 1) {
    const x = combX + (combW / 12) * i;
    teeth.push(`<line x1="${num(x)}" y1="${num(combY)}" x2="${num(x)}" y2="${num(combY + h * 0.16)}" stroke="${C.bronze}" stroke-width="5" opacity="0.75"/>`);
  }
  const bladeCx = w * 0.66;
  const bladeCy = h * 0.56;
  return {
    defs: `${radial("glow", [[0, C.muted, 0.5], [1, C.muted, 0]], "60%", "50%", "70%")}${GRAIN}`,
    background: C.porcelain,
    body: `<rect width="${w}" height="${h}" fill="url(#glow)"/>
      ${parallelLines({ w, h, step: w * 0.055, direction: "vertical", color: C.bronze, strokeWidth: 1, opacity: 0.12 })}
      <g>
        <rect x="${num(combX)}" y="${num(combY - h * 0.03)}" width="${num(combW)}" height="${num(h * 0.03)}" fill="${C.bronze}" opacity="0.85" rx="4"/>
        ${teeth.join("\n        ")}
      </g>
      <g transform="rotate(-16 ${num(bladeCx)} ${num(bladeCy)})">
        <line x1="${num(bladeCx - w * 0.14)}" y1="${num(bladeCy - h * 0.16)}" x2="${num(bladeCx + w * 0.18)}" y2="${num(bladeCy + h * 0.2)}" stroke="${C.obsidian}" stroke-width="7" stroke-linecap="round"/>
        <line x1="${num(bladeCx + w * 0.14)}" y1="${num(bladeCy - h * 0.16)}" x2="${num(bladeCx - w * 0.18)}" y2="${num(bladeCy + h * 0.2)}" stroke="${C.gold}" stroke-width="7" stroke-linecap="round"/>
        <circle cx="${num(bladeCx - w * 0.2)}" cy="${num(bladeCy + h * 0.22)}" r="${num(h * 0.045)}" fill="none" stroke="${C.obsidian}" stroke-width="7"/>
        <circle cx="${num(bladeCx + w * 0.2)}" cy="${num(bladeCy + h * 0.22)}" r="${num(h * 0.045)}" fill="none" stroke="${C.gold}" stroke-width="7"/>
      </g>
      ${grain(w, h, 0.06)}`,
  };
}

function galleryEditorial(w, h) {
  return {
    defs: `${gradient("bg", [[0, C.obsidian], [1, C.bronze]], "0%", "0%", "40%", "100%")}${GRAIN}`,
    background: C.obsidian,
    body: `<rect width="${w}" height="${h}" fill="url(#bg)" opacity="0.9"/>
      ${strandField({ w, h, seed: 42, count: 52, color: C.gold, strokeWidth: 2.2, drift: 120, opacity: 0.55 })}
      ${strandField({ w, h, seed: 7, count: 22, color: C.porcelain, strokeWidth: 1.2, drift: 80, opacity: 0.2 })}
      ${grain(w, h, 0.11)}`,
  };
}

function galleryColour(w, h) {
  return {
    defs: `${gradient("bg", [[0, C.obsidian], [1, C.bronze]], "0%", "100%", "100%", "0%")}${SOFT}${GRAIN}`,
    background: C.obsidian,
    body: `<rect width="${w}" height="${h}" fill="url(#bg)"/>
      <g filter="url(#soft)">${softBlobs({ w, h, seed: 5, colors: [C.bronze, C.gold, C.obsidian, C.muted] })}</g>
      ${grain(w, h, 0.14)}`,
  };
}

function galleryBridal(w, h) {
  return {
    defs: `${radial("glow", [[0, C.muted, 0.55], [1, C.muted, 0]], "50%", "58%", "72%")}${GRAIN}`,
    background: C.porcelain,
    body: `<rect width="${w}" height="${h}" fill="url(#glow)"/>
      ${botanical({ w, h, seed: 12, stem: C.bronze, leaf: C.gold })}
      ${botanical({ w: w * 0.55, h: h * 0.55, seed: 30, stem: C.bronze, leaf: C.bronze })}
      ${grain(w, h, 0.06)}`,
  };
}

function galleryGrooming(w, h) {
  return {
    defs: `${gradient("bg", [[0, C.obsidian], [1, C.bronze]], "0%", "0%", "0%", "100%")}${GRAIN}`,
    background: C.obsidian,
    body: `<rect width="${w}" height="${h}" fill="url(#bg)" opacity="0.85"/>
      ${parallelLines({ w, h, step: w * 0.075, direction: "vertical", color: C.gold, strokeWidth: 2, opacity: 0.4 })}
      ${parallelLines({ w, h, step: w * 0.16, direction: "vertical", color: C.porcelain, strokeWidth: 4, opacity: 0.18 })}
      ${grain(w, h, 0.1)}`,
  };
}

function galleryTexture(w, h) {
  return {
    defs: `${GRAIN}`,
    background: C.muted,
    body: `${parallelLines({ w, h, step: w * 0.05, direction: "down", color: C.obsidian, strokeWidth: 1.6, opacity: 0.22 })}
      ${parallelLines({ w, h, step: w * 0.05, direction: "up", color: C.bronze, strokeWidth: 1.6, opacity: 0.28 })}
      <rect x="${w * 0.28}" y="${h * 0.28}" width="${w * 0.44}" height="${h * 0.44}" fill="none" stroke="${C.obsidian}" stroke-width="3" opacity="0.4"/>
      ${grain(w, h, 0.12)}`,
  };
}

function galleryStyling(w, h) {
  return {
    defs: `${gradient("bg", [[0, C.obsidian], [1, C.bronze]], "0%", "0%", "100%", "80%")}${GRAIN}`,
    background: C.obsidian,
    body: `<rect width="${w}" height="${h}" fill="url(#bg)" opacity="0.9"/>
      ${strandField({ w, h, seed: 61, count: 56, color: C.gold, strokeWidth: 2, drift: 150, opacity: 0.5 })}
      ${strandField({ w, h, seed: 25, count: 26, color: C.porcelain, strokeWidth: 1.2, drift: 100, opacity: 0.2 })}
      ${grain(w, h, 0.1)}`,
  };
}

function galleryPortrait(w, h) {
  return {
    defs: `${radial("glow", [[0, C.muted, 0.5], [1, C.muted, 0]], "50%", "60%", "70%")}${GRAIN}`,
    background: C.porcelain,
    body: `<rect width="${w}" height="${h}" fill="url(#glow)"/>
      ${contourBust({ w, h, lines: 9, color: C.bronze, strokeWidth: 2.5, opacity: 0.55 })}
      ${contourBust({ w: w * 0.98, h: h * 0.98, lines: 5, color: C.gold, strokeWidth: 1.6, opacity: 0.6 })}
      ${grain(w, h, 0.06)}`,
  };
}

function galleryColourStudy(w, h) {
  const bands = [C.bronze, C.gold, C.muted, C.bronze];
  const strip = [];
  bands.forEach((color, i) => {
    const y = (h / bands.length) * i;
    strip.push(`<rect x="0" y="${num(y)}" width="${w}" height="${num(h / bands.length)}" fill="${color}" opacity="${num(0.35 + i * 0.12)}"/>`);
  });
  return {
    defs: `${gradient("bg", [[0, C.obsidian], [1, C.obsidian]], "0%", "0%", "0%", "100%")}${SOFT}${GRAIN}`,
    background: C.obsidian,
    body: `<rect width="${w}" height="${h}" fill="url(#bg)"/>
      <g filter="url(#soft)">${strip.join("\n      ")}</g>
      ${parallelLines({ w, h, step: w * 0.09, direction: "down", color: C.porcelain, strokeWidth: 1.4, opacity: 0.14 })}
      ${grain(w, h, 0.13)}`,
  };
}

function artistProfile(w, h) {
  return {
    defs: `${gradient("bg", [[0, C.obsidian], [1, C.bronze]], "0%", "0%", "30%", "100%")}${radial("glow", [[0, C.gold, 0.45], [1, C.gold, 0]], "50%", "42%", "58%")}${GRAIN}`,
    background: C.obsidian,
    body: `<rect width="${w}" height="${h}" fill="url(#bg)" opacity="0.9"/>
      <rect width="${w}" height="${h}" fill="url(#glow)"/>
      ${contourBust({ w, h, lines: 8, color: C.gold, strokeWidth: 2.4, opacity: 0.6 })}
      ${contourBust({ w: w * 0.96, h: h * 0.96, lines: 4, color: C.bronze, strokeWidth: 1.6, opacity: 0.7 })}
      ${grain(w, h, 0.1)}`,
  };
}

function studioInterior(w, h) {
  return {
    defs: `${radial("glow", [[0, C.porcelain, 0.7], [1, C.muted, 0]], "52%", "46%", "72%")}${GRAIN}`,
    background: C.porcelain,
    body: `<rect width="${w}" height="${h}" fill="url(#glow)"/>
      ${perspectiveLines({ w, h, vanishX: 0.52, vanishY: 0.44, rays: 22, color: C.bronze, strokeWidth: 2, opacity: 0.28 })}
      ${parallelLines({ w, h, step: w * 0.07, direction: "vertical", color: C.obsidian, strokeWidth: 1.4, opacity: 0.12 })}
      <rect x="${w * 0.12}" y="${h * 0.62}" width="${w * 0.34}" height="${h * 0.26}" fill="none" stroke="${C.bronze}" stroke-width="3" opacity="0.5"/>
      <rect x="${w * 0.56}" y="${h * 0.5}" width="${w * 0.3}" height="${h * 0.38}" fill="none" stroke="${C.gold}" stroke-width="3" opacity="0.5"/>
      ${grain(w, h, 0.06)}`,
  };
}

function studioDetail(w, h) {
  const bands = [C.bronze, C.gold, C.muted];
  const strip = [];
  bands.forEach((color, i) => {
    const y = (h / bands.length) * i;
    strip.push(`<rect x="0" y="${num(y)}" width="${w}" height="${num(h / bands.length)}" fill="${color}" opacity="${num(0.4 + i * 0.14)}"/>`);
  });
  return {
    defs: `${gradient("bg", [[0, C.obsidian], [1, C.obsidian]], "0%", "0%", "0%", "100%")}${SOFT}${GRAIN}`,
    background: C.obsidian,
    body: `<rect width="${w}" height="${h}" fill="url(#bg)"/>
      <g filter="url(#soft)">${strip.join("\n      ")}</g>
      ${parallelLines({ w, h, step: w * 0.07, direction: "down", color: C.obsidian, strokeWidth: 2, opacity: 0.2 })}
      ${grain(w, h, 0.14)}`,
  };
}

const artworks = [
  { file: "hero-poster.svg", width: 2400, height: 1600, title: "Hero poster artwork", desc: "Abstract editorial artwork of flowing bronze and antique gold line work over a deep obsidian colour field with fine grain.", render: heroPoster },
  { file: "hero-inset.svg", width: 1100, height: 1400, title: "Hero inset artwork", desc: "Abstract portrait-orientation artwork of dense flowing bronze strands descending across an obsidian field.", render: heroInset },
  { file: "service-detail.svg", width: 1400, height: 1100, title: "Service detail artwork", desc: "Abstract graphic study of a comb and scissors silhouette with a faint drafting-line background in bronze and antique gold on porcelain.", render: serviceDetail },
  { file: "gallery-editorial.svg", width: 1000, height: 1250, title: "Editorial artwork", desc: "Abstract editorial artwork of flowing antique gold line work on an obsidian colour field.", render: galleryEditorial },
  { file: "gallery-colour.svg", width: 1000, height: 1250, title: "Colour artwork", desc: "Abstract colour-field artwork of soft overlapping bronze, antique gold and warm muted forms with grain on obsidian.", render: galleryColour },
  { file: "gallery-bridal.svg", width: 1000, height: 1250, title: "Bridal artwork", desc: "Abstract botanical ornament artwork of delicate bronze and antique gold branches on a porcelain ground.", render: galleryBridal },
  { file: "gallery-grooming.svg", width: 1000, height: 1250, title: "Grooming artwork", desc: "Abstract architectural line study of vertical antique gold ranks on a bronze-to-obsidian field.", render: galleryGrooming },
  { file: "gallery-texture.svg", width: 1000, height: 1250, title: "Texture artwork", desc: "Abstract woven cross-hatch texture of intersecting obsidian and bronze lines on a warm muted ground.", render: galleryTexture },
  { file: "gallery-styling.svg", width: 1200, height: 850, title: "Styling artwork", desc: "Abstract landscape artwork of sweeping antique gold line work across an obsidian-to-bronze field.", render: galleryStyling },
  { file: "gallery-portrait.svg", width: 1000, height: 1250, title: "Portrait artwork", desc: "Abstract contour study of nested bronze and antique gold arches suggesting a form on a porcelain ground.", render: galleryPortrait },
  { file: "gallery-colour-study.svg", width: 1000, height: 1250, title: "Colour study artwork", desc: "Abstract layered colour bands of bronze, antique gold and warm muted tones with grain on obsidian.", render: galleryColourStudy },
  { file: "artist-profile.svg", width: 900, height: 1200, title: "Artist profile artwork", desc: "Abstract portrait-orientation artwork of nested antique gold contour arches over an obsidian-to-bronze field.", render: artistProfile },
  { file: "studio-interior.svg", width: 1600, height: 1100, title: "Studio interior artwork", desc: "Abstract architectural line study of bronze perspective lines and quiet rectangular volumes on porcelain.", render: studioInterior },
  { file: "studio-detail.svg", width: 1200, height: 1400, title: "Studio detail artwork", desc: "Abstract material-study artwork of soft bronze, antique gold and warm muted bands with fine diagonal hatching.", render: studioDetail },
];

function buildSvg(artwork) {
  const { width, height } = artwork;
  const { defs, background, body } = artwork.render(width, height);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid slice" role="img" aria-labelledby="artwork-title artwork-desc">
  <title id="artwork-title">${artwork.title} — Velvet Salon and Spa</title>
  <desc id="artwork-desc">${artwork.desc} Original project-owned artwork created in code; it is not a photograph and does not depict real people or premises.</desc>
  <defs>
    ${defs}
  </defs>
  <rect width="${width}" height="${height}" fill="${background}"/>
  ${body}
</svg>
`;
}

async function main() {
  await mkdir(outputDir, { recursive: true });
  for (const artwork of artworks) {
    const target = path.join(outputDir, artwork.file);
    await writeFile(target, buildSvg(artwork), "utf8");
    console.log(`wrote ${path.relative(process.cwd(), target)}`);
  }
  console.log(`\nGenerated ${artworks.length} original SVG artworks in public/media/original/.`);
}

await main();
