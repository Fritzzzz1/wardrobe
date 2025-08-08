import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appRoot = path.resolve(__dirname, ".."); // wardrobe/
const repoRoot = path.resolve(appRoot, ".."); // Game/

const sourcePath = path.join(repoRoot, "new designs", "PANTS.png");
const outputDir = path.join(
  appRoot,
  "src",
  "assets",
  "items",
  "png",
  "colored",
  "pants"
);

const variants = [
  { name: "blue", hue: 205, saturation: 0.65, lightnessMul: 1.0 },
  { name: "light_blue", hue: 200, saturation: 0.55, lightnessMul: 1.12 },
  { name: "dark_blue", hue: 215, saturation: 0.6, lightnessMul: 0.88 },
  { name: "black", hue: null, saturation: 0.0, lightnessMul: 0.2 },
  { name: "gray", hue: null, saturation: 0.0, lightnessMul: 0.6 },
  { name: "khaki", hue: 50, saturation: 0.45, lightnessMul: 1.02 },
  { name: "olive", hue: 85, saturation: 0.45, lightnessMul: 0.98 },
];

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h: h * 360, s, l };
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360; // wrap
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r1 = 0,
    g1 = 0,
    b1 = 0;
  if (0 <= h && h < 60) [r1, g1, b1] = [c, x, 0];
  else if (60 <= h && h < 120) [r1, g1, b1] = [x, c, 0];
  else if (120 <= h && h < 180) [r1, g1, b1] = [0, c, x];
  else if (180 <= h && h < 240) [r1, g1, b1] = [0, x, c];
  else if (240 <= h && h < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  const r = Math.round((r1 + m) * 255);
  const g = Math.round((g1 + m) * 255);
  const b = Math.round((b1 + m) * 255);
  return { r, g, b };
}

function clamp01(v) {
  return Math.min(1, Math.max(0, v));
}

function isFabricPixel(h, s, l, a) {
  if (a === 0) return false; // transparent
  if (s < 0.15) return false; // outlines and neutral areas
  if (l < 0.1 || l > 0.95) return false; // very dark outlines / specular highlights
  // accept blue/teal range to target denim; exclude rivet/skin tones
  const withinBlueRange = h >= 160 && h <= 260;
  return withinBlueRange;
}

function recolorPixelToVariant(r, g, b, a, variant) {
  const { h, s, l } = rgbToHsl(r, g, b);
  if (!isFabricPixel(h, s, l, a)) {
    return { r, g, b, a };
  }

  // Grayscale variants
  if (variant.hue === null) {
    const newL = clamp01(l * variant.lightnessMul);
    const { r: nr, g: ng, b: nb } = hslToRgb(0, 0, newL);
    return { r: nr, g: ng, b: nb, a };
  }

  const targetHue = variant.hue;
  const targetSat = variant.saturation;
  const newHue = targetHue;
  // Blend original saturation with target to preserve fabric texture
  const newSat = clamp01(0.4 * s + 0.6 * targetSat);
  const newLight = clamp01(l * variant.lightnessMul);
  const { r: nr, g: ng, b: nb } = hslToRgb(newHue, newSat, newLight);
  return { r: nr, g: ng, b: nb, a };
}

async function generate() {
  await ensureDir(outputDir);
  const input = sharp(sourcePath).ensureAlpha();
  const { data, info } = await input
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.channels !== 4) {
    throw new Error(`Expected RGBA channels=4, got ${info.channels}`);
  }

  for (const v of variants) {
    const out = Buffer.from(data); // copy original
    for (let i = 0; i < out.length; i += 4) {
      const r = out[i];
      const g = out[i + 1];
      const b = out[i + 2];
      const a = out[i + 3];
      const {
        r: nr,
        g: ng,
        b: nb,
        a: na,
      } = recolorPixelToVariant(r, g, b, a, v);
      out[i] = nr;
      out[i + 1] = ng;
      out[i + 2] = nb;
      out[i + 3] = na;
    }

    const outPath = path.join(outputDir, `pants_${v.name}.png`);
    await sharp(out, {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toFile(outPath);
    console.log(`Generated: ${path.relative(appRoot, outPath)}`);
  }
}

generate().catch((err) => {
  console.error(err);
  process.exit(1);
});
