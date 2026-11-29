import { mkdirSync, writeFileSync } from "node:fs";
import opentype from "opentype.js";
import sharp from "sharp";

const out = "public/brand";
mkdirSync(out, { recursive: true });

const serif = opentype.loadSync("assets/fonts/FrankRuhlLibre.ttf");
const sans = opentype.loadSync("assets/fonts/Heebo.ttf");

type Tone = "light" | "dark" | "mono";

const tones: Record<Tone, { ink: string; gold: string; teal: string; paper: string; ground: string }> = {
  light: { ink: "#14263D", gold: "#B89B60", teal: "#426C65", paper: "#F8F5EE", ground: "#F8F5EE" },
  dark: { ink: "#F8F5EE", gold: "#D4BC84", teal: "#8FB8B0", paper: "#14263D", ground: "#14263D" },
  mono: { ink: "#14263D", gold: "#14263D", teal: "#14263D", paper: "none", ground: "#FFFFFF" },
};

function emblem(tone: Tone) {
  const color = tones[tone];
  return `<g fill="none" stroke="${color.ink}" stroke-width="1.6" opacity="${tone === "mono" ? "0.55" : "0.45"}">
    <path d="M80 10 L146 122 H14 Z"/>
    <path d="M80 150 L14 38 H146 Z"/>
  </g>
  <path d="M28 112c18-12 36-12 52 0v28c-16-12-34-12-52 0Z" fill="${color.paper}" stroke="${color.ink}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M132 112c-18-12-36-12-52 0v28c16-12 34-12 52 0Z" fill="${color.paper}" stroke="${color.ink}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M80 112v28" stroke="${color.gold}" stroke-width="2"/>
  <path d="M80 50v58" stroke="${color.ink}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="80" cy="44" r="4.5" fill="${color.gold}"/>
  <path d="M38 62h84" stroke="${color.gold}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M68 62l8-12 10 24 8-12" stroke="${color.teal}" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M54 64v16M106 64v16" stroke="${color.ink}" stroke-width="1.8"/>
  <path d="M42 82h24c0 12-24 12-24 0Z" fill="${color.paper}" stroke="${color.ink}" stroke-width="2"/>
  <path d="M94 82h24c0 12-24 12-24 0Z" fill="${color.paper}" stroke="${color.ink}" stroke-width="2"/>`;
}

function svg(body: string, width: number, height: number, background?: string) {
  const ground = background ? `<rect width="100%" height="100%" fill="${background}"/>` : "";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="הרב חנן אפללו">
${ground}${body}
</svg>
`;
}

function textPath(font: opentype.Font, text: string, right: number, baseline: number, size: number, fill: string) {
  const visual = [...text].reverse().join("");
  const width = font.getAdvanceWidth(visual, size);
  const path = font.getPath(visual, right - width, baseline, size);
  path.fill = fill;
  return { markup: path.toSVG(2), width, left: right - width };
}

function centeredText(font: opentype.Font, text: string, center: number, baseline: number, size: number, fill: string) {
  const visual = [...text].reverse().join("");
  const width = font.getAdvanceWidth(visual, size);
  const left = center - width / 2;
  const path = font.getPath(visual, left, baseline, size);
  path.fill = fill;
  return { markup: path.toSVG(2), width, left };
}

const name = "הרב חנן אפללו";
const subtitle = "בית הוראה ובית דין";

function write(name: string, contents: string) {
  writeFileSync(`${out}/${name}`, contents);
}

for (const tone of ["light", "dark", "mono"] as const) {
  const ground = tone === "light" ? undefined : tone === "dark" ? tones.dark.ground : "#FFFFFF";
  write(`emblem-${tone}.svg`, svg(`<g>${emblem(tone)}</g>`, 160, 160, ground));
}

function horizontal(tone: Tone) {
  const color = tones[tone];
  const title = textPath(serif, name, 500, 78, 54, color.ink);
  const sub = textPath(sans, subtitle, 500, 118, 22, color.gold);
  return svg(
    `<g transform="translate(520 0)">${emblem(tone)}</g>${title.markup}${sub.markup}`,
    700,
    160,
    tone === "dark" ? color.ground : tone === "mono" ? "#FFFFFF" : color.ground,
  );
}

function vertical(tone: Tone) {
  const color = tones[tone];
  const title = centeredText(serif, name, 160, 228, 36, color.ink);
  const sub = centeredText(sans, subtitle, 160, 268, 16, color.gold);
  const rule = `<path d="M${sub.left} 246 H${sub.left + sub.width}" stroke="${color.gold}" stroke-width="1.2"/>`;
  return svg(
    `<g transform="translate(80 4) scale(0.95)">${emblem(tone)}</g>${title.markup}${sub.markup}${rule}`,
    320,
    300,
    tone === "dark" ? color.ground : "#FFFFFF",
  );
}

write("logo-horizontal-light.svg", horizontal("light"));
write("logo-horizontal-dark.svg", horizontal("dark"));
write("logo-horizontal-mono.svg", horizontal("mono"));
write("logo-vertical-light.svg", vertical("light"));
write("logo-vertical-dark.svg", vertical("dark"));

const ogTitle = textPath(serif, name, 760, 300, 72, "#F8F5EE");
const ogSub = textPath(sans, subtitle, 760, 360, 28, "#D4BC84");
const ogLine = textPath(sans, "הלכה, רפואה ומשפט", 760, 430, 24, "#8FB8B0");
const og = svg(
  `<g transform="translate(860 180) scale(1.6)">${emblem("dark")}</g>${ogTitle.markup}${ogSub.markup}${ogLine.markup}`,
  1200,
  630,
  "#14263D",
);
write("og.svg", og);

async function main() {
const files = [
  ["emblem-light.svg", "emblem-light.png", 512],
  ["emblem-dark.svg", "emblem-dark.png", 512],
  ["emblem-mono.svg", "emblem-mono.png", 512],
  ["logo-horizontal-light.svg", "logo-horizontal-light.png", 1400],
  ["logo-horizontal-dark.svg", "logo-horizontal-dark.png", 1400],
  ["logo-horizontal-mono.svg", "logo-horizontal-mono.png", 1400],
  ["logo-vertical-light.svg", "logo-vertical-light.png", 640],
  ["logo-vertical-dark.svg", "logo-vertical-dark.png", 640],
  ["og.svg", "og.png", 1200],
] as const;

for (const [source, target, width] of files) {
  await sharp(`${out}/${source}`).resize({ width }).png().toFile(`${out}/${target}`);
}

await sharp(`${out}/emblem-light.svg`).resize(32, 32).png().toFile(`${out}/favicon-32.png`);
await sharp(`${out}/emblem-light.svg`).resize(180, 180).png().toFile("app/apple-icon.png");

console.log("brand_assets_written");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "brand_build_failed");
  process.exit(1);
});
