import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const assetsDir = path.join(projectRoot, "src", "assets", "items");
const svgPath = path.join(assetsDir, "tshirt.svg");
const outputDir = path.join(assetsDir, "png", "colored", "tshirt");

// Classic T-shirt palette (names -> hex)
const palette = [
  ["white", "#ffffff"],
  ["black", "#2f2f2f"],
  ["red", "#E74C3C"],
  ["blue", "#3498DB"],
  ["green", "#2ECC71"],
  ["yellow", "#F1C40F"],
  ["orange", "#E67E22"],
  ["purple", "#9B59B6"],
  ["pink", "#FF69B4"],
  ["gray", "#BDC3C7"],
];

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function readSvgTemplate() {
  const svg = await fs.readFile(svgPath, "utf8");
  return svg;
}

function recolorSvg(svg, colorHex) {
  // Replace only the body group's fill. The SVG has: <g id="body" fill="#ffffff">
  // Make replacement robust to case/spacing.
  return svg.replace(
    /(<g\s+id=["']body["'][^>]*\sfill=)["']#[0-9a-fA-F]{3,6}["']/,
    `$1"${colorHex}"`
  );
}

async function renderSvgToPng(svgContent, outPath) {
  // Maintain the SVG's own size (96x144). Sharp will respect viewBox.
  const buffer = Buffer.from(svgContent, "utf8");
  const image = sharp(buffer, { density: 320 }); // high density for crisp edges
  await image
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(outPath);
}

async function main() {
  await ensureDir(outputDir);
  const svg = await readSvgTemplate();

  for (const [name, hex] of palette) {
    const coloredSvg = recolorSvg(svg, hex);
    const outFile = path.join(outputDir, `tshirt_${name}.png`);
    await renderSvgToPng(coloredSvg, outFile);
    console.log(`Generated: ${path.relative(projectRoot, outFile)}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
