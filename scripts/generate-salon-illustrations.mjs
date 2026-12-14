// scripts/generate-salon-illustrations.mjs
//
// Generates the project-owned, salon-specific SVG illustrations used across the
// Velvet Salon and Spa website while approved photography is unavailable:
// the salon interior, styling station, wash area, reception, service still
// lifes, hairstyle references (back-of-head silhouettes, no faces) and artist
// portrait placeholders.
//
// Everything is procedural and dependency free. Nothing depicts a real person,
// the actual Velvet premises, or a completed client result; every placement on
// the site labels these files as illustrations.
//
// Run with:  node scripts/generate-salon-illustrations.mjs
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.resolve(scriptDir, "..", "public", "media", "illustrations");

const C = {
  ink: "#11110f",
  espresso: "#211b17",
  walnut: "#3a2d24",
  umber: "#5a4535",
  clay: "#a98d7a",
  bronze: "#9c8061",
  gold: "#c8a878",
  limestone: "#ded4c6",
  porcelain: "#f4efe7",
  olive: "#626456",
  sage: "#7d8070",
  copper: "#a5653f",
};

const n = (v) => Math.round(v * 10) / 10;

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

const lin = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`)
    .join("")}</linearGradient>`;
const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`)
    .join("")}</radialGradient>`;

const GRAIN = `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>`;

function svg(w, h, title, defs, body, grainOpacity = 0.05) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">
  <title>${title}</title>
  <defs>${GRAIN}${defs}</defs>
  ${body}
  <rect width="${w}" height="${h}" filter="url(#grain)" opacity="${grainOpacity}"/>
</svg>
`;
}

// ── Shared salon furniture ─────────────────────────────────────────────────

function archPath(x, y, w, h) {
  const r = w / 2;
  return `M ${n(x)} ${n(y + h)} L ${n(x)} ${n(y + r)} A ${n(r)} ${n(r)} 0 0 1 ${n(x + w)} ${n(y + r)} L ${n(x + w)} ${n(y + h)} Z`;
}

function mirror(id, x, y, w, h) {
  const p = archPath(x, y, w, h);
  return `<clipPath id="${id}"><path d="${p}"/></clipPath>
  <path d="${archPath(x - 16, y - 16, w + 32, h + 22)}" fill="none" stroke="${C.gold}" stroke-width="2" opacity="0.4"/>
  <path d="${p}" fill="url(#glass)"/>
  <g clip-path="url(#${id})">
    <polygon points="${n(x - w * 0.2)},${n(y + h)} ${n(x + w * 0.25)},${n(y + h)} ${n(x + w * 1.1)},${n(y)} ${n(x + w * 0.7)},${n(y)}" fill="${C.porcelain}" opacity="0.07"/>
    <polygon points="${n(x + w * 0.32)},${n(y + h)} ${n(x + w * 0.4)},${n(y + h)} ${n(x + w * 1.2)},${n(y)} ${n(x + w * 1.1)},${n(y)}" fill="${C.porcelain}" opacity="0.06"/>
    <ellipse cx="${n(x + w * 0.5)}" cy="${n(y + h * 0.18)}" rx="${n(w * 0.5)}" ry="${n(w * 0.32)}" fill="url(#glow)" opacity="0.5"/>
  </g>
  <path d="${p}" fill="none" stroke="${C.bronze}" stroke-width="7"/>`;
}

function pendant(cx, top, y, coneBottom, coneSpread) {
  return `<polygon points="${n(cx - 36)},${n(y + 4)} ${n(cx + 36)},${n(y + 4)} ${n(cx + coneSpread)},${n(coneBottom)} ${n(cx - coneSpread)},${n(coneBottom)}" fill="url(#cone)"/>
  <line x1="${cx}" y1="${top}" x2="${cx}" y2="${n(y - 40)}" stroke="${C.ink}" stroke-width="2.5"/>
  <circle cx="${cx}" cy="${n(y + 6)}" r="150" fill="url(#glow)"/>
  <path d="M ${n(cx - 48)} ${n(y + 4)} Q ${cx} ${n(y - 76)} ${n(cx + 48)} ${n(y + 4)} Z" fill="url(#brass)"/>
  <ellipse cx="${cx}" cy="${n(y + 5)}" rx="44" ry="7" fill="${C.porcelain}" opacity="0.95"/>`;
}

function bottles(cx, shelfY, seed, scale = 1) {
  const r = makeRandom(seed);
  const colours = [C.porcelain, C.clay, C.limestone, C.bronze, C.sage, C.umber];
  let x = cx;
  const out = [];
  for (let i = 0; i < 5; i += 1) {
    const w = (14 + r() * 14) * scale;
    const h = (34 + r() * 40) * scale;
    const col = colours[Math.floor(r() * colours.length)];
    out.push(`<rect x="${n(x)}" y="${n(shelfY - h)}" width="${n(w)}" height="${n(h)}" rx="${n(w * 0.32)}" fill="${col}"/>`);
    out.push(`<rect x="${n(x + w * 0.28)}" y="${n(shelfY - h - 9 * scale)}" width="${n(w * 0.44)}" height="${n(10 * scale)}" rx="2" fill="${C.ink}" opacity="0.75"/>`);
    out.push(`<rect x="${n(x + w * 0.18)}" y="${n(shelfY - h * 0.62)}" width="${n(w * 0.64)}" height="${n(h * 0.22)}" fill="${C.ink}" opacity="0.12"/>`);
    x += w + (5 + r() * 8) * scale;
  }
  return out.join("");
}

function stylingChair(cx, floorY, s = 1, leather = "url(#leather)") {
  const X = (v) => n(cx + v * s);
  const Y = (v) => n(floorY + v * s);
  return `<ellipse cx="${cx}" cy="${Y(6)}" rx="${n(150 * s)}" ry="${n(22 * s)}" fill="${C.ink}" opacity="0.45"/>
  <ellipse cx="${cx}" cy="${Y(-4)}" rx="${n(92 * s)}" ry="${n(15 * s)}" fill="${C.ink}"/>
  <ellipse cx="${cx}" cy="${Y(-8)}" rx="${n(92 * s)}" ry="${n(14 * s)}" fill="none" stroke="${C.gold}" stroke-width="${n(2 * s)}" opacity="0.6"/>
  <rect x="${X(-13)}" y="${Y(-86)}" width="${n(26 * s)}" height="${n(80 * s)}" fill="url(#brassV)"/>
  <rect x="${X(-40)}" y="${Y(-96)}" width="${n(80 * s)}" height="${n(16 * s)}" rx="${n(6 * s)}" fill="${C.ink}"/>
  <rect x="${X(-100)}" y="${Y(-312)}" width="${n(200 * s)}" height="${n(200 * s)}" rx="${n(48 * s)}" fill="${leather}"/>
  <path d="M ${X(-62)} ${Y(-292)} L ${X(-62)} ${Y(-140)} M ${X(0)} ${Y(-296)} L ${X(0)} ${Y(-136)} M ${X(62)} ${Y(-292)} L ${X(62)} ${Y(-140)}" stroke="${C.ink}" stroke-width="${n(2 * s)}" opacity="0.18"/>
  <rect x="${X(-50)}" y="${Y(-356)}" width="${n(100 * s)}" height="${n(40 * s)}" rx="${n(16 * s)}" fill="${leather}"/>
  <rect x="${X(-6)}" y="${Y(-318)}" width="${n(12 * s)}" height="${n(10 * s)}" fill="${C.ink}"/>
  <rect x="${X(-128)}" y="${Y(-148)}" width="${n(256 * s)}" height="${n(58 * s)}" rx="${n(26 * s)}" fill="${leather}"/>
  <rect x="${X(-146)}" y="${Y(-200)}" width="${n(36 * s)}" height="${n(96 * s)}" rx="${n(14 * s)}" fill="url(#leatherDark)"/>
  <rect x="${X(110)}" y="${Y(-200)}" width="${n(36 * s)}" height="${n(96 * s)}" rx="${n(14 * s)}" fill="url(#leatherDark)"/>
  <rect x="${X(-128)}" y="${Y(-148)}" width="${n(256 * s)}" height="${n(10 * s)}" rx="${n(5 * s)}" fill="${C.porcelain}" opacity="0.12"/>`;
}

function plant(x, floorY, s, seed) {
  const r = makeRandom(seed);
  const leaves = [];
  for (let i = 0; i < 16; i += 1) {
    const a = -Math.PI / 2 + (r() - 0.5) * 2.4;
    const len = (110 + r() * 150) * s;
    const ex = x + Math.cos(a) * len;
    const ey = floorY - 120 * s + Math.sin(a) * len;
    leaves.push(`<path d="M ${n(x)} ${n(floorY - 110 * s)} Q ${n((x + ex) / 2 + 20 * s)} ${n((floorY - 110 * s + ey) / 2)} ${n(ex)} ${n(ey)}" stroke="${C.olive}" stroke-width="${n(3 * s)}" fill="none"/>`);
    const rot = (a * 180) / Math.PI;
    leaves.push(`<ellipse cx="${n(ex)}" cy="${n(ey)}" rx="${n((34 + r() * 22) * s)}" ry="${n((12 + r() * 6) * s)}" transform="rotate(${n(rot)} ${n(ex)} ${n(ey)})" fill="${i % 3 === 0 ? C.sage : C.olive}" opacity="${n(0.75 + r() * 0.25)}"/>`);
  }
  return `<ellipse cx="${x}" cy="${n(floorY + 4)}" rx="${n(90 * s)}" ry="${n(14 * s)}" fill="${C.ink}" opacity="0.45"/>
  ${leaves.join("")}
  <path d="M ${n(x - 62 * s)} ${n(floorY - 120 * s)} L ${n(x + 62 * s)} ${n(floorY - 120 * s)} L ${n(x + 48 * s)} ${n(floorY)} L ${n(x - 48 * s)} ${n(floorY)} Z" fill="url(#stone)"/>
  <rect x="${n(x - 66 * s)}" y="${n(floorY - 128 * s)}" width="${n(132 * s)}" height="${n(14 * s)}" rx="${n(4 * s)}" fill="${C.limestone}"/>`;
}

function floor(w, top, h, vx, step = 130) {
  const lines = [];
  for (let x = -w; x <= w * 2; x += step) {
    const bx = vx + (x - vx) * 3.2;
    lines.push(`<line x1="${n(x)}" y1="${top}" x2="${n(bx)}" y2="${n(top + h * 3)}" stroke="${C.gold}" stroke-width="1.2" opacity="0.08"/>`);
  }
  for (let i = 1; i < 7; i += 1) {
    const y = top + h * Math.pow(i / 7, 1.6);
    lines.push(`<line x1="0" y1="${n(y)}" x2="${w}" y2="${n(y)}" stroke="${C.gold}" stroke-width="1" opacity="0.07"/>`);
  }
  return `<rect x="0" y="${top}" width="${w}" height="${h}" fill="url(#floor)"/>${lines.join("")}`;
}

const sharedDefs = `
  ${lin("wall", [[0, "#1d1714"], [0.55, "#2e241e"], [1, "#3a2d24"]])}
  ${lin("floor", [[0, "#2e241d"], [1, "#120e0c"]])}
  ${lin("glass", [[0, "#5a4c40"], [0.5, "#3a3029"], [1, "#241e1a"]], 0, 0, 0.6, 1)}
  ${lin("brass", [[0, "#d9bb8b"], [1, "#8a6c4c"]])}
  ${lin("brassV", [[0, "#7c6146"], [0.45, "#d2b281"], [1, "#6d5440"]], 0, 0, 1, 0)}
  ${lin("leather", [[0, "#b49480"], [1, "#7d604f"]])}
  ${lin("leatherDark", [[0, "#8d6f5d"], [1, "#5c4538"]])}
  ${lin("stone", [[0, "#e6ddd0"], [1, "#b9ad9d"]])}
  ${lin("wood", [[0, "#5a4535"], [1, "#3a2d24"]])}
  ${lin("cone", [[0, C.gold, 0.22], [1, C.gold, 0]])}
  ${rad("glow", [[0, "#f6dcae", 0.7], [0.35, C.gold, 0.22], [1, C.gold, 0]])}
  ${rad("vignette", [[0.55, C.ink, 0], [1, C.ink, 0.55]], 0.5, 0.45, 0.75)}
`;

function fluting(w, top, bottom, step = 26, opacity = 0.05) {
  const l = [];
  for (let x = step / 2; x < w; x += step) {
    l.push(`<line x1="${n(x)}" y1="${top}" x2="${n(x)}" y2="${bottom}" stroke="${C.porcelain}" stroke-width="1.4" opacity="${opacity}"/>`);
  }
  return l.join("");
}

// ── Scenes ─────────────────────────────────────────────────────────────────

function salonInterior() {
  const W = 1600;
  const H = 1200;
  const floorY = 880;
  const centres = [380, 800, 1220];
  const body = [
    `<rect width="${W}" height="${floorY}" fill="url(#wall)"/>`,
    fluting(W, 0, floorY, 28, 0.035),
    `<rect width="${W}" height="110" fill="${C.ink}" opacity="0.5"/>`,
    floor(W, floorY, H - floorY, 800),
    `<rect x="0" y="${floorY - 6}" width="${W}" height="6" fill="${C.bronze}" opacity="0.5"/>`,
    ...centres.map((cx, i) => mirror(`m${i}`, cx - 130, 250, 260, 500)),
    ...centres.map((cx, i) => `<rect x="${cx - 175}" y="770" width="350" height="22" fill="url(#wood)"/><rect x="${cx - 175}" y="770" width="350" height="3" fill="${C.gold}" opacity="0.6"/><rect x="${cx - 175}" y="792" width="350" height="10" fill="${C.ink}" opacity="0.35"/>${bottles(cx + 40, 770, 11 + i, 0.9)}<rect x="${cx - 150}" y="742" width="60" height="28" rx="4" fill="${C.limestone}" opacity="0.9"/><rect x="${cx - 146}" y="748" width="52" height="4" fill="${C.clay}"/>`),
    ...centres.map((cx) => pendant(cx, 0, 175, floorY + 60, 260)),
    ...centres.map((cx) => `<ellipse cx="${cx}" cy="${floorY + 120}" rx="300" ry="60" fill="url(#glow)" opacity="0.35"/>`),
    ...centres.map((cx) => stylingChair(cx, 1065, 0.95)),
    plant(1500, 1120, 1.15, 5),
    // trolley
    `<g><rect x="60" y="840" width="150" height="10" rx="3" fill="${C.bronze}"/><rect x="60" y="960" width="150" height="10" rx="3" fill="${C.bronze}"/><rect x="66" y="840" width="6" height="210" fill="${C.bronze}"/><rect x="198" y="840" width="6" height="210" fill="${C.bronze}"/><circle cx="72" cy="1056" r="9" fill="${C.ink}"/><circle cx="200" cy="1056" r="9" fill="${C.ink}"/>${bottles(80, 840, 31, 0.8)}<rect x="80" y="928" width="110" height="32" rx="8" fill="${C.porcelain}" opacity="0.9"/><rect x="80" y="940" width="110" height="4" fill="${C.clay}"/></g>`,
    `<rect width="${W}" height="${H}" fill="url(#vignette)"/>`,
  ];
  return svg(W, H, "Illustration of a contemporary salon interior with arched mirrors, styling chairs and pendant lights", sharedDefs, body.join("\n  "));
}

function scissors(x, y, s, rot, col = C.espresso, accent = C.bronze) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="M -8 0 L 6 -6 L 230 -2 L 236 2 Z" fill="${col}"/>
    <path d="M -8 0 L 6 6 L 226 22 L 222 26 Z" fill="${col}" opacity="0.88"/>
    <circle cx="0" cy="0" r="7" fill="${accent}"/>
    <path d="M -8 -2 C -40 -10 -70 -30 -86 -40" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M -8 2 C -40 14 -64 40 -74 54" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="-108" cy="-52" r="26" fill="none" stroke="${col}" stroke-width="9"/>
    <circle cx="-92" cy="72" r="24" fill="none" stroke="${col}" stroke-width="9"/>
    <path d="M -116 -26 l -12 22" stroke="${col}" stroke-width="7" stroke-linecap="round"/>
  </g>`;
}

function comb(x, y, s, rot, col = C.espresso) {
  const teeth = [];
  for (let i = 0; i < 30; i += 1) {
    const tx = 8 + i * 9.5;
    const len = i < 14 ? 34 : 26;
    teeth.push(`<rect x="${tx}" y="18" width="${i < 14 ? 3 : 5}" height="${len}" rx="1.5" fill="${col}"/>`);
  }
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="0" y="0" width="300" height="22" rx="6" fill="${col}"/>${teeth.join("")}</g>`;
}

function stillLife(id, title, content, bg = C.porcelain, arch = C.limestone) {
  const W = 1000;
  const H = 1250;
  const defs = `${sharedDefs}${lin("paper", [[0, bg], [1, "#e9e1d5"]])}${rad("spot", [[0, "#ffffff", 0.55], [1, "#ffffff", 0]], 0.5, 0.35, 0.6)}`;
  const body = `<rect width="${W}" height="${H}" fill="url(#paper)"/>
  <path d="${archPath(170, 170, 660, 940)}" fill="${arch}"/>
  <path d="${archPath(150, 150, 700, 980)}" fill="none" stroke="${C.bronze}" stroke-width="2" opacity="0.5"/>
  <rect width="${W}" height="${H}" fill="url(#spot)"/>
  <rect x="0" y="1000" width="${W}" height="250" fill="${C.ink}" opacity="0.05"/>
  <line x1="0" y1="1000" x2="${W}" y2="1000" stroke="${C.bronze}" stroke-width="2" opacity="0.4"/>
  ${content}`;
  return [id, svg(W, H, title, defs, body, 0.04)];
}

function hairLock(x, y, s, col, accent, seed, len = 520) {
  const r = makeRandom(seed);
  const strands = [];
  for (let i = 0; i < 26; i += 1) {
    const off = (i - 13) * 4.2;
    const sway = 70 + r() * 30;
    strands.push(`<path d="M ${n(off)} 0 C ${n(off + sway)} ${n(len * 0.3)} ${n(off - sway)} ${n(len * 0.62)} ${n(off * 0.4 + 30)} ${n(len)}" stroke="${i % 4 === 0 ? accent : col}" stroke-width="${n(3 + r() * 2.5)}" fill="none" stroke-linecap="round" opacity="${n(0.75 + r() * 0.25)}"/>`);
  }
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-60" y="-24" width="120" height="30" rx="8" fill="${C.bronze}"/>${strands.join("")}</g>`;
}

function serviceArt() {
  const items = [];
  items.push(stillLife("service-cut", "Illustration of salon scissors, a cutting comb and a lock of hair",
    `${hairLock(330, 260, 1.1, C.walnut, C.bronze, 3)}${comb(470, 820, 1.25, -18)}${scissors(520, 560, 1.35, -36)}`));
  items.push(stillLife("service-colour", "Illustration of a colour bowl, tint brush, foils and a swatch of tones",
    (() => {
      const sw = [C.espresso, C.walnut, C.umber, C.copper, C.bronze, C.gold, C.limestone];
      const swatch = sw.map((c, i) => `<g transform="rotate(${-36 + i * 12} 340 900)"><rect x="322" y="420" width="36" height="480" rx="18" fill="${c}"/><circle cx="340" cy="880" r="8" fill="${C.porcelain}"/></g>`).join("");
      const foils = [0, 1, 2].map((i) => `<rect x="${600 + i * 46}" y="${300 + i * 30}" width="70" height="380" fill="#d8d3cc" transform="rotate(${8 + i * 6} ${635 + i * 46} ${490 + i * 30})"/><rect x="${612 + i * 46}" y="${300 + i * 30}" width="46" height="300" fill="${i === 1 ? C.copper : C.gold}" opacity="0.85" transform="rotate(${8 + i * 6} ${635 + i * 46} ${490 + i * 30})"/>`).join("");
      return `${swatch}${foils}
      <ellipse cx="660" cy="930" rx="190" ry="40" fill="${C.ink}" opacity="0.15"/>
      <path d="M 480 820 Q 480 950 660 950 Q 840 950 840 820 Z" fill="${C.espresso}"/>
      <ellipse cx="660" cy="820" rx="180" ry="34" fill="${C.walnut}"/>
      <ellipse cx="660" cy="822" rx="160" ry="26" fill="${C.copper}"/>
      <g transform="rotate(-28 640 760)"><rect x="560" y="740" width="320" height="22" rx="10" fill="${C.ink}"/><rect x="520" y="736" width="50" height="30" rx="4" fill="${C.porcelain}"/></g>`;
    })()));
  items.push(stillLife("service-texture", "Illustration of defined curls and a wide-tooth comb",
    (() => {
      const r = makeRandom(9);
      const curls = [];
      for (let i = 0; i < 7; i += 1) {
        const x = 260 + i * 70 + r() * 20;
        let d = `M ${x} 250`;
        for (let k = 0; k < 9; k += 1) {
          const y = 250 + k * 70;
          const dir = k % 2 === 0 ? 1 : -1;
          d += ` C ${n(x + dir * 60)} ${y + 10} ${n(x + dir * 60)} ${y + 60} ${x} ${y + 70}`;
        }
        curls.push(`<path d="${d}" stroke="${i % 3 === 1 ? C.bronze : C.walnut}" stroke-width="${n(10 + r() * 6)}" fill="none" stroke-linecap="round" opacity="0.92"/>`);
      }
      const teeth = Array.from({ length: 11 }, (_, i) => `<rect x="${i * 24}" y="30" width="10" height="110" rx="5" fill="${C.espresso}"/>`).join("");
      return `<rect x="350" y="226" width="300" height="34" rx="10" fill="${C.bronze}"/>${curls.join("")}<g transform="translate(560 830) rotate(-14)"><rect x="-10" y="0" width="275" height="40" rx="14" fill="${C.espresso}"/>${teeth}</g>`;
    })()));
  items.push(stillLife("service-care", "Illustration of hair and scalp care products, a rolled towel and droplets",
    `<ellipse cx="500" cy="985" rx="320" ry="30" fill="${C.ink}" opacity="0.12"/>
    <rect x="280" y="560" width="150" height="420" rx="40" fill="${C.espresso}"/><rect x="320" y="500" width="70" height="70" rx="10" fill="${C.bronze}"/><rect x="345" y="420" width="20" height="90" rx="8" fill="${C.ink}"/><rect x="300" y="700" width="110" height="120" fill="${C.porcelain}" opacity="0.9"/><rect x="316" y="730" width="78" height="6" fill="${C.bronze}"/><rect x="316" y="750" width="56" height="4" fill="${C.clay}"/>
    <rect x="470" y="700" width="120" height="280" rx="24" fill="${C.clay}"/><rect x="500" y="640" width="60" height="64" rx="8" fill="${C.espresso}"/><path d="M 530 500 L 530 640" stroke="${C.espresso}" stroke-width="10"/><ellipse cx="530" cy="500" rx="24" ry="30" fill="${C.espresso}"/>
    <rect x="620" y="860" width="200" height="120" rx="20" fill="${C.porcelain}"/><rect x="610" y="830" width="220" height="44" rx="12" fill="${C.bronze}"/>
    <g transform="translate(700 650)"><circle r="92" fill="${C.porcelain}"/><circle r="70" fill="none" stroke="${C.limestone}" stroke-width="10"/><circle r="44" fill="none" stroke="${C.limestone}" stroke-width="10"/><circle r="18" fill="${C.limestone}"/></g>
    ${[[640, 360, 1], [720, 300, 0.7], [600, 270, 0.55], [770, 420, 0.5]].map(([x, y, s]) => `<path d="M ${x} ${y - 46 * s} C ${x + 30 * s} ${y} ${x + 30 * s} ${y + 30 * s} ${x} ${y + 30 * s} C ${x - 30 * s} ${y + 30 * s} ${x - 30 * s} ${y} ${x} ${y - 46 * s} Z" fill="${C.bronze}" opacity="0.85"/>`).join("")}`));
  items.push(stillLife("service-grooming", "Illustration of a straight razor, a beard brush and hair clippers",
    `<g transform="translate(300 360) rotate(18)"><rect x="0" y="0" width="70" height="380" rx="30" fill="${C.espresso}"/><rect x="-6" y="0" width="82" height="40" rx="10" fill="${C.bronze}"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${2 + i * 9}" y="-26" width="5" height="30" fill="${C.walnut}"/>`).join("")}<rect x="22" y="120" width="26" height="60" rx="8" fill="${C.ink}"/><circle cx="35" cy="320" r="10" fill="${C.gold}"/></g>
    <g transform="translate(470 520) rotate(-20)"><path d="M 0 0 L 330 0 Q 350 0 350 22 L 350 70 L 30 70 Q 0 70 0 40 Z" fill="#cfc8bd"/><path d="M 0 0 L 330 0 L 330 12 L 0 12 Z" fill="${C.porcelain}"/><rect x="-250" y="10" width="250" height="40" rx="18" fill="${C.walnut}"/><circle cx="-6" cy="30" r="8" fill="${C.gold}"/></g>
    <g transform="translate(560 760)"><rect x="0" y="80" width="260" height="130" rx="30" fill="${C.umber}"/><rect x="0" y="80" width="260" height="20" rx="8" fill="${C.bronze}"/>${Array.from({ length: 30 }, (_, i) => `<rect x="${10 + i * 8}" y="${10 + (i % 3) * 4}" width="4" height="${74 - (i % 3) * 4}" rx="2" fill="${C.espresso}"/>`).join("")}</g>`));
  items.push(stillLife("service-bridal", "Illustration of a floral hair comb, hair pins and a hand mirror",
    `<g transform="translate(500 470)">
      <path d="M -220 60 Q 0 -30 220 60" stroke="${C.bronze}" stroke-width="16" fill="none" stroke-linecap="round"/>
      ${Array.from({ length: 16 }, (_, i) => { const t = i / 15; const x = -210 + t * 420; const y = 60 - Math.sin(t * Math.PI) * 44; return `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x)}" y2="${n(y + 130)}" stroke="${C.bronze}" stroke-width="7" stroke-linecap="round"/>`; }).join("")}
      ${[[-150, 20, 40], [-60, -14, 56], [50, -16, 48], [150, 18, 38], [0, -40, 30]].map(([x, y, r]) => `<g transform="translate(${x} ${y})">${Array.from({ length: 6 }, (_, k) => `<ellipse cx="0" cy="${-r * 0.55}" rx="${r * 0.38}" ry="${r * 0.6}" fill="${C.porcelain}" stroke="${C.clay}" stroke-width="2" transform="rotate(${k * 60})"/>`).join("")}<circle r="${r * 0.22}" fill="${C.gold}"/></g>`).join("")}
      ${[[-110, -40], [110, -44], [-200, 0], [200, 0]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="34" ry="12" fill="${C.sage}" transform="rotate(${x > 0 ? 30 : -30} ${x} ${y})"/>`).join("")}
    </g>
    ${[0, 1, 2].map((i) => `<path d="M ${300 + i * 40} 760 L ${300 + i * 40} 960 M ${316 + i * 40} 760 C ${330 + i * 40} 820 ${302 + i * 40} 880 ${316 + i * 40} 960" stroke="${C.espresso}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="${300 + i * 40}" cy="756" r="8" fill="${C.gold}"/>`).join("")}
    <g transform="translate(640 860) rotate(-30)"><ellipse cx="0" cy="0" rx="110" ry="130" fill="${C.bronze}"/><ellipse cx="0" cy="0" rx="94" ry="114" fill="url(#glass)"/><path d="M -60 -60 L 40 -90" stroke="${C.porcelain}" stroke-width="8" opacity="0.25" stroke-linecap="round"/><rect x="-18" y="126" width="36" height="200" rx="14" fill="${C.bronze}"/></g>`));
  items.push(stillLife("service-consultation", "Illustration of a consultation table with a tone swatch ring, notebook and pen",
    `<ellipse cx="500" cy="985" rx="340" ry="26" fill="${C.ink}" opacity="0.12"/>
    <g transform="translate(250 720) rotate(-8)"><rect x="0" y="0" width="300" height="240" rx="10" fill="${C.espresso}"/><rect x="16" y="10" width="270" height="220" rx="6" fill="${C.porcelain}"/>${Array.from({ length: 7 }, (_, i) => `<line x1="40" y1="${50 + i * 26}" x2="${240 - (i % 3) * 30}" y2="${50 + i * 26}" stroke="${C.clay}" stroke-width="3" opacity="0.7"/>`).join("")}<rect x="250" y="-30" width="14" height="250" rx="6" fill="${C.bronze}" transform="rotate(14 257 95)"/></g>
    <g transform="translate(650 520)"><circle r="40" fill="none" stroke="${C.bronze}" stroke-width="10"/>${[C.ink, C.espresso, C.walnut, C.umber, C.copper, C.clay, C.bronze, C.gold, C.limestone].map((c, i) => `<g transform="rotate(${60 + i * 14})"><path d="M 30 -10 C 140 -30 220 -10 290 0 C 220 10 140 26 30 10 Z" fill="${c}"/></g>`).join("")}</g>`));
  return items;
}

// Back-of-head hairstyle references: shoulders, neck and a hairstyle shape. No faces.
// `shape` is the hair silhouette; `details` are clipped to it; `extra` sits on top.
function figure({ shape, fill, details = "", extra = "", fade = null, bumps = "" }, title, bg = C.limestone, opts = {}) {
  opts = { ...opts, bumps };
  const W = 1000;
  const H = 1250;
  const skin = opts.skin ?? "#b08a6f";
  const defs = `${sharedDefs}${lin("bg", [[0, bg], [1, "#cfc4b4"]])}${lin("shirt", [[0, opts.shirt ?? C.espresso], [1, C.ink]])}${lin("skin", [[0, skin], [1, "#8c6a53"]])}${rad("halo", [[0, "#ffffff", 0.5], [1, "#ffffff", 0]], 0.5, 0.38, 0.55)}${lin("fade", [[0, fill, 0.9], [1, fill, 0]])}
  <clipPath id="hair"><path d="${shape}"/></clipPath><clipPath id="head"><ellipse cx="500" cy="560" rx="150" ry="190"/></clipPath>`;
  const body = `<rect width="${W}" height="${H}" fill="url(#bg)"/>
  <path d="${archPath(130, 110, 740, 1200)}" fill="${C.porcelain}" opacity="0.55"/>
  <rect width="${W}" height="${H}" fill="url(#halo)"/>
  <path d="M 120 1250 C 140 1040 300 960 420 940 L 580 940 C 700 960 860 1040 880 1250 Z" fill="url(#shirt)"/>
  <path d="M 428 680 L 428 958 Q 500 994 572 958 L 572 680 Z" fill="url(#skin)"/>
  <path d="M 428 900 Q 500 930 572 900" stroke="${C.ink}" stroke-width="2" fill="none" opacity="0.12"/>
  <ellipse cx="364" cy="590" rx="24" ry="42" fill="url(#skin)"/>
  <ellipse cx="636" cy="590" rx="24" ry="42" fill="url(#skin)"/>
  <ellipse cx="500" cy="560" rx="150" ry="190" fill="url(#skin)"/>
  ${fade ? `<rect x="340" y="${fade[0]}" width="320" height="${fade[1] - fade[0]}" fill="url(#fade)" clip-path="url(#head)"/>` : ""}
  ${opts.bumps ?? ""}<path d="${shape}" fill="${fill}"/>
  <g clip-path="url(#hair)">${details}</g>
  ${extra}`;
  return svg(W, H, title, defs, body, 0.035);
}

function strands(paths, col, width, opacity = 0.5) {
  return paths.map((d) => `<path d="${d}" stroke="${col}" stroke-width="${width}" fill="none" stroke-linecap="round" opacity="${opacity}"/>`).join("");
}

function fanStrands(cx, top, bottom, spread, count, col, width, seed, opacity = 0.45) {
  const r = makeRandom(seed);
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1) - 0.5;
    const x0 = cx + t * spread * 0.3;
    const x1 = cx + t * spread + (r() - 0.5) * 20;
    out.push(`M ${n(x0)} ${top} C ${n(x0 + t * 120)} ${n(top + (bottom - top) * 0.3)} ${n(x1 - t * 10)} ${n(top + (bottom - top) * 0.7)} ${n(x1)} ${n(bottom - r() * 18)}`);
  }
  return strands(out, col, width, opacity);
}

function hairstyles() {
  const dark = C.espresso;
  const list = [];
  const bob = "M 330 560 C 320 380 400 330 500 330 C 600 330 680 380 670 560 L 684 792 L 316 792 Z";
  list.push(["style-precision-bob", figure({ shape: bob, fill: dark,
    details: `${fanStrands(500, 320, 800, 380, 30, C.umber, 3, 2, 0.6)}<rect x="300" y="780" width="400" height="12" fill="${C.ink}" opacity="0.35"/>` },
    "Illustrated hairstyle reference: a blunt precision bob seen from behind")]);
  const layers = "M 335 560 C 325 380 400 330 500 330 C 600 330 675 380 665 560 C 700 700 720 860 704 1030 L 650 1000 L 610 1050 L 552 1008 L 500 1062 L 448 1008 L 390 1050 L 350 1000 L 296 1030 C 280 860 300 700 335 560 Z";
  list.push(["style-long-layers", figure({ shape: layers, fill: C.walnut,
    details: `${fanStrands(500, 320, 1070, 460, 40, C.umber, 3.5, 4, 0.7)}${fanStrands(500, 340, 980, 360, 16, C.bronze, 2.5, 5, 0.4)}` },
    "Illustrated hairstyle reference: long soft layers seen from behind")]);
  const longHair = "M 335 560 C 325 380 400 330 500 330 C 600 330 675 380 665 560 C 690 700 712 860 694 1004 C 600 1040 400 1040 306 1004 C 288 860 310 700 335 560 Z";
  list.push(["style-highlights", figure({ shape: longHair, fill: C.walnut,
    details: `${fanStrands(500, 320, 1040, 420, 18, C.gold, 10, 6, 0.7)}${fanStrands(500, 320, 1040, 400, 26, "#e6cfa5", 3, 7, 0.55)}<rect x="300" y="320" width="400" height="120" fill="url(#rootShade)"/>` },
    "Illustrated hairstyle reference: long hair with hand-painted golden highlights seen from behind").replace("</defs>", `${lin("rootShade", [[0, C.walnut, 1], [1, C.walnut, 0]])}</defs>`)]);
  const waves = "M 330 560 C 320 380 400 330 500 330 C 600 330 680 380 670 560 C 720 640 700 760 730 880 C 640 940 360 940 270 880 C 300 760 280 640 330 560 Z";
  list.push(["style-copper-waves", figure({ shape: waves, fill: C.copper,
    details: strands(Array.from({ length: 14 }, (_, i) => { const x = 280 + i * 34; return `M ${x + 20} 320 C ${x - 30} 460 ${x + 50} 600 ${x} 720 C ${x - 40} 800 ${x + 30} 860 ${x} 940`; }), "#c78557", 6, 0.75) },
    "Illustrated hairstyle reference: rich copper colour with soft waves seen from behind")]);
  list.push(["style-defined-curls", figure((() => {
    const r = makeRandom(12);
    const bumps = [];
    for (let i = 0; i < 26; i += 1) {
      const a = (i / 26) * Math.PI * 2;
      const x = 500 + Math.cos(a) * 240;
      const y = 560 + Math.sin(a) * 250;
      if (y > 800) continue;
      bumps.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(46 + r() * 14)}" fill="${dark}"/>`);
    }
    const rings = [];
    for (let i = 0; i < 150; i += 1) {
      const a = r() * Math.PI * 2;
      const rr = Math.sqrt(r());
      const x = 500 + Math.cos(a) * rr * 280;
      const y = 560 + Math.sin(a) * rr * 290;
      if (y > 830) continue;
      const rad0 = 12 + r() * 12;
      rings.push(`<path d="M ${n(x - rad0)} ${n(y)} a ${n(rad0)} ${n(rad0)} 0 1 1 ${n(rad0 * 0.6)} ${n(rad0 * 0.9)}" stroke="${i % 3 ? C.umber : C.bronze}" stroke-width="${n(4 + r() * 3)}" fill="none" stroke-linecap="round" opacity="0.85"/>`);
    }
    const shape = "M 260 560 C 250 330 380 270 500 270 C 620 270 750 330 740 560 C 740 700 700 800 640 830 L 360 830 C 300 800 260 700 260 560 Z";
    return { shape, fill: dark, details: rings.join(""), bumps: bumps.join("") };
  })(), "Illustrated hairstyle reference: voluminous defined curls seen from behind")]);
  const crop = "M 352 560 C 340 400 410 352 500 352 C 590 352 660 400 648 560 C 600 586 400 586 352 560 Z";
  list.push(["style-textured-crop", figure({ shape: crop, fill: dark, fade: [540, 760],
    details: strands(Array.from({ length: 22 }, (_, i) => { const x = 360 + i * 13; return `M ${x} 360 l ${i % 2 ? 16 : -12} 46 M ${x + 4} 430 l ${i % 2 ? -10 : 12} 40`; }), C.umber, 5, 0.8) },
    "Illustrated hairstyle reference: a short textured crop with a skin fade seen from behind", C.limestone, { shirt: C.olive })]);
  const updo = "M 340 600 C 320 400 400 340 500 340 C 600 340 680 400 660 600 C 650 660 610 700 500 706 C 390 700 350 660 340 600 Z";
  list.push(["style-bridal-updo", figure({ shape: updo, fill: C.walnut,
    details: strands(Array.from({ length: 16 }, (_, i) => `M ${340 + i * 21} 360 C ${380 + i * 14} 480 ${460 + i * 5} 560 500 640`), C.umber, 3.5, 0.6),
    extra: `<circle cx="500" cy="650" r="92" fill="${C.walnut}"/>${strands(Array.from({ length: 9 }, (_, i) => `M ${430 + i * 14} 600 C ${450 + i * 8} 640 ${560 - i * 6} 690 ${500} ${730 - i * 4}`), C.umber, 4, 0.75)}
    ${[[430, 600], [468, 574], [520, 572], [566, 592], [598, 630]].map(([x, y], k) => `<g transform="translate(${x} ${y})">${Array.from({ length: 5 }, (_, j) => `<ellipse cx="0" cy="-10" rx="7" ry="11" fill="${C.porcelain}" transform="rotate(${j * 72})"/>`).join("")}<circle r="5" fill="${C.gold}"/></g>${k % 2 ? `<ellipse cx="${x + 20}" cy="${y + 10}" rx="13" ry="5" fill="${C.sage}" transform="rotate(30 ${x + 20} ${y + 10})"/>` : ""}`).join("")}` },
    "Illustrated hairstyle reference: a low bridal updo with floral pins seen from behind", C.limestone, { shirt: C.porcelain })]);
  const blow = "M 330 560 C 310 360 400 320 500 320 C 600 320 690 360 670 560 C 690 680 730 760 760 840 C 700 900 620 880 600 860 C 540 900 460 900 400 860 C 380 880 300 900 240 840 C 270 760 310 680 330 560 Z";
  list.push(["style-blow-dry", figure({ shape: blow, fill: C.umber,
    details: strands(Array.from({ length: 16 }, (_, i) => { const x = 300 + i * 26; const dir = x < 500 ? -1 : 1; return `M ${500 + (x - 500) * 0.4} 320 C ${x} 500 ${x - dir * 20} 700 ${x + dir * 80} 880`; }), C.bronze, 5, 0.6) },
    "Illustrated hairstyle reference: a bouncy blow-dry finish with volume seen from behind")]);
  const taper = "M 350 540 C 340 380 410 334 500 334 C 600 334 666 380 652 540 C 600 572 400 572 350 540 Z";
  list.push(["style-classic-taper", figure({ shape: taper, fill: C.walnut, fade: [520, 720],
    details: `${strands(Array.from({ length: 14 }, (_, i) => `M ${456 + i * 14} 340 C ${480 + i * 16} 410 ${520 + i * 12} 470 ${560 + i * 8} 560`), C.umber, 4, 0.8)}${strands(Array.from({ length: 8 }, (_, i) => `M ${446 - i * 14} 340 C ${430 - i * 14} 410 ${410 - i * 10} 470 ${390 - i * 6} 560`), C.umber, 4, 0.8)}<path d="M 450 334 C 452 420 452 480 452 560" stroke="${C.limestone}" stroke-width="3" opacity="0.55"/>` },
    "Illustrated hairstyle reference: a classic side-parted taper seen from behind", C.limestone, { shirt: C.walnut })]);
  return list;
}

function stationScene(id, title, tool) {
  const W = 1000;
  const H = 1250;
  const toolArt = {
    scissors: `${scissors(560, 868, 0.55, -8, C.porcelain, C.gold)}${comb(330, 880, 0.55, 0, C.limestone)}`,
    colour: `<path d="M 560 860 Q 560 900 620 900 Q 680 900 680 860 Z" fill="${C.porcelain}"/><ellipse cx="620" cy="860" rx="60" ry="12" fill="${C.copper}"/><rect x="320" y="868" width="180" height="12" rx="6" fill="${C.limestone}" transform="rotate(-6 410 874)"/>`,
    razor: `<rect x="330" y="860" width="140" height="30" rx="12" fill="${C.limestone}"/><rect x="560" y="852" width="90" height="40" rx="12" fill="${C.porcelain}"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${566 + i * 9}" y="836" width="4" height="18" fill="${C.limestone}"/>`).join("")}`,
  }[tool];
  const body = `<rect width="${W}" height="${H}" fill="url(#wall)"/>
  ${fluting(W, 0, 980, 26, 0.04)}
  ${floor(W, 980, 270, 500, 110)}
  ${mirror("sm", 250, 200, 500, 700)}
  <rect x="200" y="892" width="600" height="26" fill="url(#wood)"/><rect x="200" y="892" width="600" height="3" fill="${C.gold}" opacity="0.6"/>
  ${toolArt}
  ${pendant(500, 0, 110, 1100, 300)}
  ${stylingChair(500, 1200, 1.25)}
  <rect width="${W}" height="${H}" fill="url(#vignette)"/>`;
  return [id, svg(W, H, title, sharedDefs, body)];
}

function washArea() {
  const W = 1000;
  const H = 1250;
  const tiles = [];
  for (let y = 120; y < 900; y += 60) tiles.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${C.porcelain}" stroke-width="1.2" opacity="0.06"/>`);
  for (let x = 0; x < W; x += 120) tiles.push(`<line x1="${x}" y1="120" x2="${x}" y2="900" stroke="${C.porcelain}" stroke-width="1.2" opacity="0.05"/>`);
  const towels = [0, 1, 2, 3, 4].map((i) => `<circle cx="${270 + i * 64}" cy="352" r="30" fill="${i % 2 ? C.limestone : C.porcelain}"/><circle cx="${270 + i * 64}" cy="352" r="12" fill="none" stroke="${C.clay}" stroke-width="3" opacity="0.6"/>`).join("");
  const body = `<rect width="${W}" height="${H}" fill="url(#wall)"/>${tiles.join("")}
  ${floor(W, 900, 350, 500, 110)}
  <rect x="200" y="380" width="600" height="18" fill="url(#wood)"/>${towels}${bottles(600, 380, 41, 1)}
  ${pendant(700, 0, 120, 1000, 260)}
  <ellipse cx="560" cy="1060" rx="340" ry="40" fill="${C.ink}" opacity="0.4"/>
  <path d="M 380 640 L 470 640 L 470 1040 L 380 1040 Z" fill="url(#stone)"/>
  <path d="M 260 640 Q 260 760 425 760 Q 590 760 590 640 Z" fill="${C.porcelain}"/>
  <ellipse cx="425" cy="640" rx="165" ry="36" fill="${C.limestone}"/>
  <ellipse cx="425" cy="644" rx="140" ry="26" fill="#b9ad9d"/>
  <path d="M 425 520 L 425 470 Q 425 440 455 440 L 500 440" stroke="${C.gold}" stroke-width="12" fill="none" stroke-linecap="round"/>
  <rect x="408" y="520" width="34" height="40" rx="6" fill="${C.gold}"/>
  <path d="M 560 760 L 840 680 Q 880 670 890 710 L 900 760 Q 905 800 860 810 L 590 860 Z" fill="url(#leather)"/>
  <path d="M 520 820 Q 520 780 560 770 L 900 770 Q 940 770 940 810 L 940 860 Q 940 900 900 900 L 560 900 Q 520 900 520 860 Z" fill="url(#leather)"/>
  <rect x="540" y="900" width="380" height="40" rx="12" fill="url(#leatherDark)"/>
  <rect x="580" y="940" width="20" height="110" fill="url(#brassV)"/><rect x="860" y="940" width="20" height="110" fill="url(#brassV)"/>
  <path d="M 590 640 L 640 700 Q 600 720 590 680 Z" fill="${C.limestone}"/>
  <rect width="${W}" height="${H}" fill="url(#vignette)"/>`;
  return svg(W, H, "Illustration of a salon wash area with a basin, reclining chair and rolled towels", sharedDefs, body);
}

function reception() {
  const W = 1000;
  const H = 1250;
  const flutes = Array.from({ length: 22 }, (_, i) => `<rect x="${170 + i * 30}" y="830" width="20" height="270" rx="10" fill="${i % 2 ? "#b9ad9d" : C.limestone}"/>`).join("");
  const body = `<rect width="${W}" height="${H}" fill="url(#wall)"/>
  ${fluting(W, 0, 1100, 30, 0.035)}
  ${floor(W, 1100, 150, 500, 110)}
  <path d="${archPath(330, 180, 340, 520)}" fill="${C.walnut}"/>
  <path d="${archPath(330, 180, 340, 520)}" fill="none" stroke="${C.bronze}" stroke-width="4"/>
  <circle cx="500" cy="420" r="96" fill="none" stroke="${C.gold}" stroke-width="3"/>
  <path d="M 452 372 L 500 476 L 548 372" stroke="${C.gold}" stroke-width="10" fill="none" stroke-linejoin="miter"/>
  <text x="500" y="560" text-anchor="middle" font-family="Georgia, serif" font-size="30" letter-spacing="10" fill="${C.gold}">VELVET</text>
  ${pendant(300, 0, 140, 820, 200)}${pendant(700, 0, 140, 820, 200)}
  <rect x="140" y="790" width="720" height="44" rx="10" fill="url(#wood)"/><rect x="140" y="790" width="720" height="4" fill="${C.gold}" opacity="0.6"/>
  ${flutes}
  <rect x="160" y="740" width="70" height="50" rx="6" fill="${C.porcelain}"/><rect x="170" y="752" width="50" height="4" fill="${C.clay}"/>
  <path d="M 720 790 L 740 700 L 800 700 L 820 790 Z" fill="${C.limestone}"/>
  ${plant(890, 1160, 0.9, 21)}
  <rect width="${W}" height="${H}" fill="url(#vignette)"/>`;
  return svg(W, H, "Illustration of a salon reception desk with a fluted front, pendant lights and an arched monogram wall", sharedDefs, body);
}

const files = [
  ["salon-interior", salonInterior()],
  ["salon-wash", washArea()],
  ["salon-reception", reception()],
  stationScene("salon-station", "Illustration of a styling station with an arched mirror, styling chair and cutting tools", "scissors"),
  stationScene("artist-hair", "Illustrated placeholder: an empty styling station set for cutting, standing in for an artist portrait", "scissors"),
  stationScene("artist-colour", "Illustrated placeholder: an empty styling station set for colour, standing in for an artist portrait", "colour"),
  stationScene("artist-grooming", "Illustrated placeholder: an empty styling station set for grooming, standing in for an artist portrait", "razor"),
  ...serviceArt(),
  ...hairstyles(),
];

await mkdir(outputDir, { recursive: true });
for (const [name, content] of files) {
  await writeFile(path.join(outputDir, `${name}.svg`), content);
}
console.log(`Wrote ${files.length} illustrations to ${path.relative(process.cwd(), outputDir)}`);
