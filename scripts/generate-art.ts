/**
 * Generates consistent flat-style packaging illustrations (SVG) for every
 * product, category and hamper, plus the logo and PWA icons.
 *   npx tsx scripts/generate-art.ts
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { CATEGORIES, HAMPERS, PRODUCTS, type Pack } from "../prisma/catalog-data";

const OUT = path.join(process.cwd(), "public");
/*
 * Palette strictly from DESIGN.md (stripe.com): ink navy, ink-mute, hairline,
 * canvas / canvas-soft, indigo primary. Product colours are mapped onto the
 * ink → canvas-soft ramp at equal luminance so packs read as cool slate tones.
 */
const LABEL = "#0D253D"; // DESIGN.md ink
const LABEL_DARK = "#1C1E54"; // DESIGN.md brand-dark-900
const ACCENT = "#E3E8EE"; // DESIGN.md hairline (lids, ribbons, label rules)
const LIGHT = "#FFFFFF"; // DESIGN.md canvas
const CANVAS = "#F6F9FC"; // DESIGN.md canvas-soft
const INK = "#0D253D"; // DESIGN.md ink
const MUTED = "#64748D"; // DESIGN.md ink-mute
const PRIMARY = "#533AFD"; // DESIGN.md primary
const SERIF = "sohne-var, Inter, 'SF Pro Display', system-ui, sans-serif";
const SANS = "sohne-var, Inter, 'SF Pro Display', system-ui, sans-serif";

/** Colour on the DESIGN.md ink → canvas-soft ramp with the input's perceived brightness. */
function gray(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const l = Math.round(0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255));
  const t = (Math.max(40, Math.min(200, l)) - 40) / 160;
  const a = [0x0d, 0x25, 0x3d], b = [0xa8, 0xc3, 0xde]; // ink → hairline-input
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return `#${((c[0] << 16) | (c[1] << 8) | c[2]).toString(16).padStart(6, "0")}`;
}

function rng(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

/** Split "Name (Sub)" and wrap the main name into up to 3 lines. */
function labelLines(name: string, max = 13): { lines: string[]; sub?: string } {
  const m = name.match(/^(.*?)\s*\((.*)\)\s*$/);
  const main = m ? m[1] : name;
  const sub = m ? m[2] : undefined;
  const words = main.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return { lines: lines.slice(0, 3), sub };
}

let CUTOUT = false;
function background(seed: string, tint: string) {
  if (CUTOUT) return `<ellipse cx="300" cy="545" rx="190" ry="18" fill="${INK}" fill-opacity="0.18"/>`;
  return `
  <rect width="600" height="600" fill="${CANVAS}"/>
  <circle cx="300" cy="300" r="250" fill="${tint}" fill-opacity="0.08"/>
  <ellipse cx="300" cy="545" rx="190" ry="18" fill="${INK}" fill-opacity="0.10"/>`;
}

function label(opts: { x: number; y: number; w: number; h: number; name: string; tagline: string; rx?: number; dark?: boolean }) {
  const { x, y, w, h, name, tagline, rx = 14 } = opts;
  const { lines, sub } = labelLines(name, w > 230 ? 14 : 12);
  const cx = x + w / 2;
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(lines.length >= 3 ? 24 : lines.length === 2 ? 28 : 32, Math.floor((w - 28) / (longest * 0.56)));
  const lineH = size * 1.12;
  const blockH = lines.length * lineH + (sub ? 22 : 0);
  const startY = y + 52 + (h - 52 - 34 - blockH) / 2 + size * 0.85;
  const text = lines
    .map((l, i) => `<text x="${cx}" y="${(startY + i * lineH).toFixed(1)}" text-anchor="middle" font-family="${SERIF}" font-size="${size}" font-weight="400" fill="${LIGHT}">${esc(l)}</text>`)
    .join("");
  const subText = sub
    ? `<text x="${cx}" y="${(startY + lines.length * lineH - 4).toFixed(1)}" text-anchor="middle" font-family="${SANS}" font-size="15" font-style="italic" fill="${ACCENT}">${esc(sub)}</text>`
    : "";
  return `
  <g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${LABEL}"/>
    <rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" rx="${rx - 5}" fill="none" stroke="${ACCENT}" stroke-width="1.5" stroke-opacity="0.8"/>
    <text x="${cx}" y="${y + 34}" text-anchor="middle" font-family="${SANS}" font-size="13" font-weight="400" letter-spacing="3" fill="${ACCENT}">KESAR &amp; CO.</text>
    <path d="M${cx - 30},${y + 44} h60" stroke="${ACCENT}" stroke-width="1.2"/>
    ${text}${subText}
    <text x="${cx}" y="${y + h - 18}" text-anchor="middle" font-family="${SANS}" font-size="11.5" letter-spacing="1.5" fill="${LIGHT}" fill-opacity="0.85">${esc(tagline.toUpperCase())}</text>
  </g>`;
}

function pieces(seed: string, color: string, area: { x: number; y: number; w: number; h: number }, kind: "nut" | "round" | "flake", n = 22) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < n; i++) {
    const x = area.x + r() * area.w;
    const y = area.y + r() * area.h;
    const c = shade(color, Math.round((r() - 0.5) * 40));
    if (kind === "nut") {
      const rot = Math.round(r() * 180);
      out += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(13 + r() * 5).toFixed(0)}" ry="${(8 + r() * 3).toFixed(0)}" transform="rotate(${rot} ${x.toFixed(0)} ${y.toFixed(0)})" fill="${c}" stroke="${shade(color, -45)}" stroke-width="1.2"/>`;
    } else if (kind === "round") {
      out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(10 + r() * 6).toFixed(0)}" fill="${c}" stroke="${shade(color, -45)}" stroke-width="1.2"/>`;
    } else {
      const rot = Math.round(r() * 180);
      out += `<rect x="${(x - 12).toFixed(0)}" y="${(y - 4).toFixed(0)}" width="24" height="8" rx="4" transform="rotate(${rot} ${x.toFixed(0)} ${y.toFixed(0)})" fill="${c}"/>`;
    }
  }
  return out;
}

function svg(body: string, title: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${body}</svg>\n`;
}

const TAGLINES: Record<Pack, string> = {
  pouch: "Hand-sorted · Premium",
  tin: "Sun-dried · Stone-ground",
  snackpack: "Fresh homemade namkeen",
  sweetbox: "Pure ghee · No colours",
  jar: "Sun-cured · Small batch",
  hamper: "Gift hamper",
};

function drawPack(pack: Pack, name: string, rawColor: string, seed: string, tagline = TAGLINES[pack]) {
  const color = gray(rawColor);
  switch (pack) {
    case "pouch": {
      const kraft = "#A8C3DE";
      return `
      ${background(seed, color)}
      <path d="M170,110 L430,110 L438,500 Q438,530 408,530 L192,530 Q162,530 162,500 Z" fill="${kraft}"/>
      <path d="M170,110 L430,110 L431,150 L169,150 Z" fill="${shade(kraft, -25)}"/>
      <path d="M182,125 h236" stroke="${shade(kraft, -50)}" stroke-width="2" stroke-dasharray="6 5"/>
      <rect x="212" y="170" width="176" height="110" rx="55" fill="#FFFFFF" fill-opacity="0.85"/>
      <clipPath id="w-${seed}"><rect x="212" y="170" width="176" height="110" rx="55"/></clipPath>
      <g clip-path="url(#w-${seed})">${pieces(seed, color, { x: 205, y: 165, w: 190, h: 120 }, "nut", 26)}</g>
      ${label({ x: 186, y: 300, w: 228, h: 200, name, tagline })}
      <path d="M170,110 L175,500" stroke="#fff" stroke-opacity="0.25" stroke-width="6"/>`;
    }
    case "tin": {
      return `
      ${background(seed, color)}
      <ellipse cx="300" cy="150" rx="140" ry="30" fill="${shade(ACCENT, -30)}"/>
      <rect x="160" y="120" width="280" height="40" fill="${ACCENT}"/>
      <ellipse cx="300" cy="120" rx="140" ry="30" fill="${shade(ACCENT, 25)}"/>
      <ellipse cx="300" cy="118" rx="110" ry="20" fill="none" stroke="${shade(ACCENT, -20)}" stroke-width="2"/>
      <path d="M168,165 L168,500 Q168,530 300,530 Q432,530 432,500 L432,165 Z" fill="#F6F9FC"/>
      <path d="M168,165 L432,165" stroke="#E3E8EE" stroke-width="3"/>
      ${label({ x: 178, y: 215, w: 244, h: 230, name, tagline, rx: 8 })}
      <circle cx="300" cy="490" r="16" fill="${color}"/>
      <path d="M190,170 L190,505" stroke="#fff" stroke-opacity="0.5" stroke-width="8"/>`;
    }
    case "snackpack": {
      const body = "#F6F9FC";
      const crimp = (y: number) =>
        Array.from({ length: 14 }, (_, i) => `<path d="M${182 + i * 17},${y} l8,10 l9,-10" fill="none" stroke="${LABEL_DARK}" stroke-opacity="0.45" stroke-width="2"/>`).join("");
      return `
      ${background(seed, color)}
      <path d="M175,95 L425,95 L415,135 Q440,320 415,500 L425,535 L175,535 L185,500 Q160,320 185,135 Z" fill="${body}"/>
      <rect x="175" y="95" width="250" height="40" fill="${LABEL}"/>
      ${crimp(105)}
      <rect x="175" y="495" width="250" height="40" fill="${LABEL}"/>
      ${crimp(505)}
      <rect x="215" y="150" width="170" height="95" rx="18" fill="#FFFFFF"/>
      <clipPath id="w-${seed}"><rect x="215" y="150" width="170" height="95" rx="18"/></clipPath>
      <g clip-path="url(#w-${seed})">${pieces(seed, color, { x: 210, y: 145, w: 180, h: 105 }, "flake", 40)}</g>
      ${label({ x: 190, y: 262, w: 220, h: 220, name, tagline })}`;
    }
    case "sweetbox": {
      return `
      ${background(seed, color)}
      <path d="M130,230 L300,180 L470,230 L470,470 L300,525 L130,470 Z" fill="#F6F9FC"/>
      <path d="M300,250 L470,230 L470,470 L300,525 Z" fill="#E3E8EE"/>
      <path d="M130,230 L300,180 L470,230 L300,250 Z" fill="${LABEL}"/>
      <path d="M215,205 L385,205" stroke="${ACCENT}" stroke-width="10"/>
      <path d="M300,180 L300,250" stroke="${ACCENT}" stroke-width="10"/>
      <g transform="translate(0 0)">
        <circle cx="232" cy="215" r="20" fill="${ACCENT}"/>
        <circle cx="262" cy="200" r="14" fill="${shade(ACCENT, 20)}"/>
      </g>
      <rect x="140" y="270" width="150" height="70" rx="30" fill="#FFFFFF" transform="skewY(4)"/>
      <clipPath id="w-${seed}"><rect x="140" y="270" width="150" height="70" rx="30" transform="skewY(4)"/></clipPath>
      <g clip-path="url(#w-${seed})">${pieces(seed, color, { x: 140, y: 280, w: 150, h: 75 }, "round", 14)}</g>
      ${label({ x: 140, y: 360, w: 150, h: 130, name, tagline: "Pure ghee", rx: 10 }).replace(/font-size="(2[4-9]|3[0-2])"/g, 'font-size="17"')}
      <text x="385" y="370" text-anchor="middle" font-family="${SERIF}" font-size="20" font-style="italic" fill="${LABEL}" transform="skewY(-7) translate(0 45)">Since 1998</text>`;
    }
    case "jar": {
      return `
      ${background(seed, color)}
      <rect x="195" y="150" width="210" height="40" rx="8" fill="${shade(ACCENT, -20)}"/>
      <path d="M170,150 Q300,95 430,150 L420,185 Q300,165 180,185 Z" fill="${LABEL}"/>
      <path d="M180,160 l20,18 M215,150 l20,20 M250,145 l20,22 M285,143 l20,22 M320,144 l20,22 M355,147 l20,21 M390,152 l18,18" stroke="${LIGHT}" stroke-opacity="0.55" stroke-width="3"/>
      <path d="M182,186 Q300,170 418,186" fill="none" stroke="#64748D" stroke-width="4"/>
      <path d="M190,195 L410,195 Q440,215 440,260 L440,490 Q440,530 400,530 L200,530 Q160,530 160,490 L160,260 Q160,215 190,195 Z" fill="#F6F9FC" fill-opacity="0.9" stroke="#E3E8EE" stroke-width="3"/>
      <path d="M172,270 L428,270 L428,490 Q428,518 400,518 L200,518 Q172,518 172,490 Z" fill="${color}"/>
      <clipPath id="w-${seed}"><path d="M172,270 L428,270 L428,490 Q428,518 400,518 L200,518 Q172,518 172,490 Z"/></clipPath>
      <g clip-path="url(#w-${seed})">${pieces(seed, shade(color, 15), { x: 170, y: 265, w: 260, h: 255 }, "nut", 30)}</g>
      ${label({ x: 196, y: 300, w: 208, h: 190, name, tagline, rx: 12 })}
      <path d="M178,215 L178,500" stroke="#fff" stroke-opacity="0.6" stroke-width="8" stroke-linecap="round"/>`;
    }
    case "hamper": {
      return `
      ${background(seed, color)}
      <rect x="130" y="250" width="340" height="275" rx="14" fill="${color}"/>
      <rect x="115" y="205" width="370" height="70" rx="12" fill="${shade(color, 22)}"/>
      <rect x="280" y="205" width="40" height="320" fill="${ACCENT}"/>
      <rect x="115" y="228" width="370" height="0" fill="${ACCENT}"/>
      <path d="M300,205 C250,150 200,150 215,190 C225,215 280,210 300,205 Z" fill="${ACCENT}" stroke="${shade(ACCENT, -40)}" stroke-width="2"/>
      <path d="M300,205 C350,150 400,150 385,190 C375,215 320,210 300,205 Z" fill="${ACCENT}" stroke="${shade(ACCENT, -40)}" stroke-width="2"/>
      <circle cx="300" cy="203" r="14" fill="${shade(ACCENT, -25)}"/>
      <rect x="160" y="320" width="100" height="150" rx="8" fill="${LIGHT}" opacity="0.18"/>
      ${label({ x: 340, y: 300, w: 115, h: 190, name: name.split(" ")[0], tagline: "Gift", rx: 8 }).replace(/font-size="(2[4-9]|3[0-2])"/g, 'font-size="20"')}
      <text x="210" y="460" text-anchor="middle" font-family="${SERIF}" font-size="22" font-style="italic" fill="${LIGHT}">Kesar &amp; Co.</text>`;
    }
  }
}

/** Second gallery image: the contents in a brass bowl. */
function drawBowl(name: string, rawColor: string, seed: string, kind: "nut" | "round" | "flake") {
  const color = gray(rawColor);
  return `
  ${background(seed + "bowl", color)}
  <ellipse cx="300" cy="330" rx="200" ry="60" fill="${shade(color, -10)}"/>
  <g>${pieces(seed + "b", color, { x: 120, y: 240, w: 360, h: 100 }, kind, 60)}</g>
  <path d="M95,330 Q100,500 300,505 Q500,500 505,330 Z" fill="${ACCENT}"/>
  <path d="M95,330 Q300,360 505,330" fill="none" stroke="${shade(ACCENT, -35)}" stroke-width="4"/>
  <path d="M140,380 Q300,420 460,380" fill="none" stroke="${shade(ACCENT, 30)}" stroke-width="3"/>
  <ellipse cx="300" cy="510" rx="80" ry="14" fill="${shade(ACCENT, -40)}"/>
  <text x="300" y="120" text-anchor="middle" font-family="${SERIF}" font-size="34" font-weight="400" fill="${LABEL}">${esc(labelLines(name, 40).lines.join(" "))}</text>
  <text x="300" y="155" text-anchor="middle" font-family="${SANS}" font-size="15" letter-spacing="2" fill="${INK}" fill-opacity="0.7">WHAT'S INSIDE THE PACK</text>`;
}

function write(rel: string, content: string) {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

const LOGO_MARK = `
  <circle cx="60" cy="60" r="58" fill="${LABEL}"/>
  <circle cx="60" cy="60" r="50" fill="none" stroke="${ACCENT}" stroke-width="2"/>
  <g transform="translate(60 64)">
    <path d="M0,-38 C14,-24 14,-8 0,4 C-14,-8 -14,-24 0,-38 Z" fill="${ACCENT}"/>
    <path d="M0,4 C-6,-14 -26,-24 -36,-18 C-30,-2 -14,6 0,4 Z" fill="${shade(ACCENT, 25)}"/>
    <path d="M0,4 C6,-14 26,-24 36,-18 C30,-2 14,6 0,4 Z" fill="${shade(ACCENT, 25)}"/>
    <path d="M0,4 L0,30" stroke="${LIGHT}" stroke-width="3" stroke-linecap="round"/>
    <path d="M0,4 C-4,-6 -8,-12 -12,-14 M0,4 C4,-6 8,-12 12,-14 M0,4 L0,-14" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
  </g>`;

async function main() {
  const catPack = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.pack]));
  const kindFor: Record<Pack, "nut" | "round" | "flake"> = {
    pouch: "nut",
    tin: "round",
    snackpack: "flake",
    sweetbox: "round",
    jar: "nut",
    hamper: "round",
  };

  for (const p of PRODUCTS) {
    const pack = catPack[p.category] as Pack;
    write(`products/${p.slug}.svg`, svg(drawPack(pack, p.name, p.color, p.slug), `${p.name} by Kesar & Co.`));
    write(`products/${p.slug}-2.svg`, svg(drawBowl(p.name, p.color, p.slug, kindFor[pack]), `${p.name}, contents`));
  }
  CUTOUT = true;
  for (const p of PRODUCTS) write(`products/cut/${p.slug}.svg`, svg(drawPack(catPack[p.category] as Pack, p.name, p.color, p.slug), p.name));
  for (const h of HAMPERS) write(`products/cut/hamper-${h.slug}.svg`, svg(drawPack("hamper", h.name, h.color, h.slug), h.name));
  CUTOUT = false;
  for (const h of HAMPERS) {
    write(`products/hamper-${h.slug}.svg`, svg(drawPack("hamper", h.name, h.color, h.slug), `${h.name} gift hamper`));
  }
  const catColor: Record<string, string> = {
    "dry-fruits-nuts": "#8A8A8A",
    "masalas-spice-blends": "#575757",
    "traditional-snacks": "#A6A6A6",
    "sweets-laddoos": "#9A9A9A",
    "pickles-chutneys": "#6E6E6E",
    "gift-hampers": "#3A3A3A",
  };
  for (const c of CATEGORIES) {
    const name = c.name.replace(" & ", " & ").replace("Masalas & Spice Blends", "Masalas");
    write(`categories/${c.slug}.svg`, svg(drawPack(c.pack, name, catColor[c.slug], c.slug + "cat"), c.name));
  }
  write("products/placeholder.svg", svg(drawPack("pouch", "Kesar & Co.", "#8A8A8A", "placeholder"), "Kesar & Co. product"));

  // Logo + PWA icons
  const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">${LOGO_MARK}</svg>\n`;
  write("logo-mark.svg", logo);
  const icon = (size: number, pad = 0) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}"><rect width="120" height="120" fill="${PRIMARY}"/><g transform="translate(${pad} ${pad}) scale(${(120 - pad * 2) / 120})">${LOGO_MARK}</g></svg>`;
  write("icons/icon.svg", icon(512));
  for (const s of [192, 512]) {
    await sharp(Buffer.from(icon(s))).png().toFile(path.join(OUT, `icons/icon-${s}.png`));
    await sharp(Buffer.from(icon(s, 14))).png().toFile(path.join(OUT, `icons/maskable-${s}.png`));
  }
  await sharp(Buffer.from(icon(180, 6))).png().toFile(path.join(OUT, "icons/apple-touch-icon.png"));
  await sharp(Buffer.from(icon(48))).png().toFile(path.join(OUT, "icons/favicon-48.png"));

  // Open Graph image (1200x630)
  const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
    <rect width="1200" height="630" fill="${CANVAS}"/>
    <rect x="0" y="0" width="1200" height="14" fill="${PRIMARY}"/>
    <g transform="translate(90 120) scale(1.6)">${LOGO_MARK}</g>
    <text x="90" y="400" font-family="${SERIF}" font-size="84" font-weight="300" letter-spacing="-2" fill="${LABEL}">Kesar &amp; Co.</text>
    <text x="90" y="460" font-family="${SANS}" font-size="30" fill="${INK}">Pure dry fruits, hand-ground masalas</text>
    <text x="90" y="502" font-family="${SANS}" font-size="30" fill="${INK}">&amp; homemade snacks, delivered across India</text>
    <text x="90" y="570" font-family="${SANS}" font-size="22" letter-spacing="4" fill="${MUTED}">SINCE 1998 · SUVARNAPUR</text>
    <circle cx="960" cy="320" r="220" fill="${PRIMARY}" fill-opacity="0.08"/>
  </svg>`;
  await sharp(Buffer.from(og)).png().toFile(path.join(OUT, "og-image.png"));

  console.log(`Generated art for ${PRODUCTS.length} products, ${HAMPERS.length} hampers, ${CATEGORIES.length} categories.`);
}

main();
