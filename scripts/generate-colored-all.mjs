import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appRoot = path.resolve(__dirname, "..");

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

function clamp01(v) {
  return Math.min(1, Math.max(0, v));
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
  h = ((h % 360) + 360) % 360;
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

function isOutlineOrAccent(h, s, l) {
  if (l < 0.12) return true; // outlines and deep shadows
  // gold/orange rivets/buttons
  if (h >= 25 && h <= 55 && s > 0.4 && l > 0.25 && l < 0.85) return true;
  return false;
}

function recolorPixel(r, g, b, a, variant) {
  if (a === 0) return { r, g, b, a };
  const { h, s, l } = rgbToHsl(r, g, b);
  if (s < 0.15 || l < 0.1 || l > 0.97) return { r, g, b, a }; // keep outlines/speculars
  if (isOutlineOrAccent(h, s, l)) return { r, g, b, a };

  if (variant.hue === null) {
    const newL = clamp01(l * (variant.lightnessMul ?? 1));
    const { r: nr, g: ng, b: nb } = hslToRgb(0, 0, newL);
    return { r: nr, g: ng, b: nb, a };
  }

  const newHue = variant.hue;
  const newSat = clamp01(0.4 * s + 0.6 * (variant.saturation ?? s));
  const newLight = clamp01(l * (variant.lightnessMul ?? 1));
  const { r: nr, g: ng, b: nb } = hslToRgb(newHue, newSat, newLight);
  return { r: nr, g: ng, b: nb, a };
}

const baseDir = path.join(appRoot, "src", "assets", "items", "png");
const outBase = path.join(baseDir, "colored");

const palettes = {
  tshirt: [
    ["white", null, 0, 0.95],
    ["black", null, 0, 0.2],
    ["red", 0, 0.72, 1.0],
    ["blue", 210, 0.65, 1.0],
    ["green", 135, 0.6, 1.0],
    ["yellow", 50, 0.85, 1.05],
    ["orange", 25, 0.8, 1.0],
    ["purple", 275, 0.55, 1.0],
    ["pink", 340, 0.55, 1.05],
    ["gray", null, 0, 0.6],
  ],
  pants: [
    ["blue", 205, 0.65, 1.0],
    ["light_blue", 200, 0.55, 1.12],
    ["dark_blue", 215, 0.6, 0.88],
    ["black", null, 0, 0.22],
    ["gray", null, 0, 0.6],
    ["khaki", 50, 0.45, 1.02],
    ["olive", 85, 0.45, 0.98],
  ],
  hat: [
    ["white", null, 0, 0.95],
    ["black", null, 0, 0.22],
    ["red", 0, 0.72, 1.0],
    ["blue", 210, 0.65, 1.0],
    ["green", 135, 0.6, 1.0],
    ["yellow", 50, 0.85, 1.05],
    ["gray", null, 0, 0.65],
  ],
  coat: [
    ["brown", 25, 0.55, 0.9],
    ["black", null, 0, 0.25],
    ["gray", null, 0, 0.65],
    ["blue", 210, 0.45, 0.95],
    ["green", 135, 0.45, 0.95],
    ["red", 0, 0.6, 0.95],
    ["khaki", 45, 0.4, 1.02],
  ],
  raincoat: [
    ["yellow", 50, 0.95, 1.08],
    ["blue", 205, 0.8, 1.0],
    ["red", 0, 0.85, 1.0],
    ["green", 135, 0.8, 1.0],
    ["black", null, 0, 0.22],
    ["orange", 28, 0.9, 1.03],
  ],
  slippers: [
    ["black", null, 0, 0.25],
    ["gray", null, 0, 0.65],
    ["blue", 210, 0.55, 1.0],
    ["pink", 340, 0.55, 1.05],
  ],
  underwear: [
    ["white", null, 0, 0.95],
    ["black", null, 0, 0.2],
    ["gray", null, 0, 0.65],
    ["red", 0, 0.65, 1.0],
    ["blue", 210, 0.55, 1.0],
  ],
  folded_1: [
    ["white", null, 0, 0.95],
    ["black", null, 0, 0.2],
    ["red", 0, 0.72, 1.0],
    ["blue", 210, 0.65, 1.0],
    ["green", 135, 0.6, 1.0],
    ["yellow", 50, 0.85, 1.05],
    ["purple", 275, 0.55, 1.0],
    ["gray", null, 0, 0.6],
  ],
  folded_2: [
    ["white", null, 0, 0.95],
    ["black", null, 0, 0.2],
    ["red", 0, 0.72, 1.0],
    ["blue", 210, 0.65, 1.0],
    ["green", 135, 0.6, 1.0],
    ["yellow", 50, 0.85, 1.05],
    ["purple", 275, 0.55, 1.0],
    ["gray", null, 0, 0.6],
  ],
  folded_3: [
    ["white", null, 0, 0.95],
    ["black", null, 0, 0.2],
    ["red", 0, 0.72, 1.0],
    ["blue", 210, 0.65, 1.0],
    ["green", 135, 0.6, 1.0],
    ["yellow", 50, 0.85, 1.05],
    ["purple", 275, 0.55, 1.0],
    ["gray", null, 0, 0.6],
  ],
};

function getSrcFile(itemKey) {
  const nameMap = {
    folded_1: "folded_1",
    folded_2: "folded_2",
    folded_3: "folded_3",
  };
  const fileName = nameMap[itemKey] ?? itemKey;
  return path.join(baseDir, `${fileName}.png`);
}

async function generateForItem(itemKey, entries) {
  const srcPath = getSrcFile(itemKey);
  const outDir = path.join(outBase, itemKey);
  await ensureDir(outDir);

  const input = sharp(srcPath).ensureAlpha();
  const { data, info } = await input
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.channels !== 4) throw new Error(`Expected RGBA for ${itemKey}`);

  for (const [variantName, hue, saturation, lightnessMul] of entries) {
    const out = Buffer.from(data);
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
      } = recolorPixel(r, g, b, a, {
        hue,
        saturation,
        lightnessMul,
      });
      out[i] = nr;
      out[i + 1] = ng;
      out[i + 2] = nb;
      out[i + 3] = na;
    }
    const outPath = path.join(outDir, `${itemKey}_${variantName}.png`);
    await sharp(out, {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toFile(outPath);
    console.log(`Generated: ${path.relative(appRoot, outPath)}`);
  }
}

async function main() {
  for (const [itemKey, entries] of Object.entries(palettes)) {
    await generateForItem(itemKey, entries);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
