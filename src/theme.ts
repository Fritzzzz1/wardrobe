export const theme = {
  colors: {
    background: 0xfff8f0, // Warm White
    panel: 0xf5f1e8, // Soft Beige
    wood: 0x8b7355, // Gentle Brown
    outline: 0x2c3e50, // Deep Navy
    success: 0x10b981,
    warning: 0xf59e0b,
    error: 0xef4444,
    info: 0x3b82f6,
  },
  html: {
    background: "#FFF8F0",
    panel: "#F5F1E8",
    wood: "#8B7355",
    outline: "#2C3E50",
  },
};

export function hexToRgb(hex: number) {
  const r = (hex >> 16) & 0xff;
  const g = (hex >> 8) & 0xff;
  const b = hex & 0xff;
  return { r, g, b };
}

export function colorDistance(a: number, b: number) {
  const ar = (a >> 16) & 0xff;
  const ag = (a >> 8) & 0xff;
  const ab = a & 0xff;
  const br = (b >> 16) & 0xff;
  const bg = (b >> 8) & 0xff;
  const bb = b & 0xff;
  const dr = ar - br;
  const dg = ag - bg;
  const db = ab - bb;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}
