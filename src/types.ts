export type Rect = { x: number; y: number; w: number; h: number };

export type Item = {
  id: string;
  label: string;
  gridW: number;
  gridH: number;
  baseGridW?: number;
  baseGridH?: number;
  rot: number;
  x: number;
  y: number;
  hangable?: boolean;
  color: number;
  assetUrl: string;
  foldable?: boolean;
  folded?: boolean;
  folding?: boolean;
  foldSequence?: string[];
  foldProgress?: number;
  foldedAssetUrl?: string;
  // Wearable metadata and attachment state
  wearCategory?: "HAT" | "TOP" | "BOTTOM" | "FOOTWEAR" | "OUTER" | "ACCESSORY";
  attachedTo?: "rod" | "avatar";
  attachedSlotId?: string; // for rod: slot index; for avatar: category id
};
