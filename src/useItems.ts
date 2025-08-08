import { useState } from "react";
import type { Item } from "./types";
import pantsPngUrl from "./assets/items/png/pants.png";
import tshirtPngUrl from "./assets/items/png/tshirt.png";
import slippersPngUrl from "./assets/items/png/slippers.png";
import hatPngUrl from "./assets/items/png/hat.png";
import foldedSquareUrl from "./assets/items/png/folded_1.png";

export const GRID = 48;
export const CANVAS_W = 900;
export const CANVAS_H = 560;

export const CLOSET_COLS = 4;
export const CLOSET_ROWS = 5;
export const CLOSET_X = 40;
export const CLOSET_Y = 80;

export const closetRect = {
  x: CLOSET_X,
  y: CLOSET_Y,
  w: CLOSET_COLS * GRID,
  h: CLOSET_ROWS * GRID,
};

export function useItems() {
  const [items, setItems] = useState<Item[]>(() => [
    {
      id: "p1",
      label: "Pants",
      gridW: 2,
      gridH: 3,
      baseGridW: 2,
      baseGridH: 3,
      rot: 0,
      x: CLOSET_X + closetRect.w + 40,
      y: CLOSET_Y + 40,
      color: 0x6aa6d9,
      assetUrl: pantsPngUrl,
      foldable: true,
      folded: false,
      folding: false,
      foldSequence: ["right-leg", "left-leg", "hem"],
      foldProgress: 0,
      foldedAssetUrl: foldedSquareUrl,
      hangable: true,
      wearCategory: "BOTTOM",
    },
    {
      id: "t1",
      label: "T-Shirt",
      gridW: 2,
      gridH: 3,
      baseGridW: 2,
      baseGridH: 3,
      rot: 0,
      x: CLOSET_X + closetRect.w + 40,
      y: CLOSET_Y + 40 + 3 * GRID + 16,
      color: 0xf97316,
      assetUrl: tshirtPngUrl,
      foldable: true,
      folded: false,
      folding: false,
      foldSequence: ["right-sleeve", "left-sleeve", "hem"],
      foldProgress: 0,
      foldedAssetUrl: foldedSquareUrl,
      hangable: true,
      wearCategory: "TOP",
    },
    {
      id: "b1",
      label: "Slippers",
      gridW: 2,
      gridH: 1,
      baseGridW: 2,
      baseGridH: 1,
      rot: 0,
      x: CLOSET_X + closetRect.w + 40,
      y: CLOSET_Y + 40 + 3 * GRID + 16 + 3 * GRID + 16,
      color: 0xec4899,
      assetUrl: slippersPngUrl,
      foldable: false,
      wearCategory: "FOOTWEAR",
    },
    {
      id: "h1",
      label: "Hat",
      gridW: 2,
      gridH: 2,
      baseGridW: 2,
      baseGridH: 2,
      rot: 0,
      x: CLOSET_X + closetRect.w + 40 + 2 * GRID + 16,
      y: CLOSET_Y + 40,
      color: 0x10b981,
      assetUrl: hatPngUrl,
      foldable: false,
      folded: false,
      folding: false,
      foldSequence: ["band", "crown", "brim"],
      foldProgress: 0,
      foldedAssetUrl: foldedSquareUrl,
      wearCategory: "HAT",
    },
  ]);

  const update = (id: string, patch: Partial<Item>) =>
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
    );

  return { items, setItems, update };
}
