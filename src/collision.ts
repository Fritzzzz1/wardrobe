import type { Item } from "./types";
import { GRID } from "./useItems";

export function enumerateCells(
  xPx: number,
  yPx: number,
  wCells: number,
  hCells: number
) {
  const gx = Math.round(xPx / GRID);
  const gy = Math.round(yPx / GRID);
  const cells: string[] = [];
  for (let dy = 0; dy < hCells; dy++) {
    for (let dx = 0; dx < wCells; dx++) {
      cells.push(`${gx + dx},${gy + dy}`);
    }
  }
  return cells;
}

export function buildOccupiedSet(items: Item[], excludeId?: string) {
  const occupied = new Set<string>();
  for (const it of items) {
    if (it.id === excludeId) continue;
    const wCells = it.rot % 180 === 0 ? it.gridW : it.gridH;
    const hCells = it.rot % 180 === 0 ? it.gridH : it.gridW;
    const cells = enumerateCells(it.x, it.y, wCells, hCells);
    for (const c of cells) occupied.add(c);
  }
  return occupied;
}

export function isPlacementFree(
  items: Item[],
  excludeId: string,
  xPx: number,
  yPx: number,
  wCells: number,
  hCells: number
) {
  const occ = buildOccupiedSet(items, excludeId);
  const cells = enumerateCells(xPx, yPx, wCells, hCells);
  return cells.every((c) => !occ.has(c));
}
