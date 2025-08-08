import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appRoot = path.resolve(__dirname, "..");

const sourcePath = path.join(
  appRoot,
  "src",
  "assets",
  "items",
  "png",
  "pants.png"
);
const outputDir = path.join(
  appRoot,
  "src",
  "assets",
  "items",
  "png",
  "colored",
  "pants"
);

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

function clamp01(v) {
  return Math.min(1, Math.max(0, v));
}

function isAccentOrOutline(h, s, l) {
  if (l < 0.12) return true; // outlines and deep shadows
  // rivet (orange/yellow accent)
  if (h >= 25 && h <= 55 && s > 0.4 && l > 0.25 && l < 0.85) return true;
  return false;
}

async function main() {
  await ensureDir(outputDir);
  const input = sharp(sourcePath).ensureAlpha();
  const { data, info } = await input
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.channels !== 4)
    throw new Error(`Expected RGBA, got ${info.channels}`);

  const out = Buffer.from(data);
  for (let i = 0; i < out.length; i += 4) {
    const r = out[i];
    const g = out[i + 1];
    const b = out[i + 2];
    const a = out[i + 3];
    if (a === 0) continue; // keep transparency
    const { h, s, l } = rgbToHsl(r, g, b);
    if (isAccentOrOutline(h, s, l)) continue; // keep accents/outlines
    const newL = clamp01(l * 0.22);
    const { r: nr, g: ng, b: nb } = hslToRgb(0, 0, newL);
    out[i] = nr;
    out[i + 1] = ng;
    out[i + 2] = nb; // keep alpha
  }

  const outPath = path.join(outputDir, `pants_black.png`);
  await sharp(out, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(outPath);
  console.log(`Generated: ${path.relative(appRoot, outPath)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
