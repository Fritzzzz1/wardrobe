import { GRID, CANVAS_W } from "./useItems";

export const snapToGrid = (x: number, y: number) => ({
  x: Math.round(x / GRID) * GRID,
  y: Math.round(y / GRID) * GRID,
});

export const clampToCanvas = (
  x: number,
  y: number,
  wPx: number,
  hPx: number,
  canvasHeight: number = 480 // Default to grid section height (10 rows * 48px)
) => ({
  x: Math.max(0, Math.min(x, CANVAS_W - wPx)),
  y: Math.max(0, Math.min(y, canvasHeight - hPx)),
});
