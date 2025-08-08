import { create } from "zustand";

export type ItemId = string;

export type ItemKind = "TOP" | "BOTTOM" | "FOOTWEAR" | "OUTER" | "ACCESSORY";

export interface ItemModel {
  id: ItemId;
  name: string;
  kind: ItemKind;
  color: number;
  width: number;
  height: number;
  canHang?: boolean;
  canFold?: boolean;
}

export interface PlacedItemState {
  id: ItemId;
  x: number;
  y: number;
  rot: 0 | 90;
  state: "placed" | "dragging" | "pending";
}

export interface OutfitSelection {
  top?: ItemId;
  bottom?: ItemId;
  footwear?: ItemId;
  outer?: ItemId;
  accessories: ItemId[];
}

export interface GameState {
  catalog: Record<ItemId, ItemModel>;
  placed: Record<ItemId, PlacedItemState>;
  outfit: OutfitSelection;
  moveItem: (id: ItemId, x: number, y: number) => void;
  rotateItem: (id: ItemId) => void;
  setOutfit: (slot: keyof OutfitSelection, id?: ItemId) => void;
  insertItem: (item: ItemModel, state: PlacedItemState) => void;
}

export const useGame = create<GameState>((set) => ({
  catalog: {},
  placed: {},
  outfit: { accessories: [] },
  moveItem: (id, x, y) =>
    set((s) => ({ placed: { ...s.placed, [id]: { ...s.placed[id], x, y } } })),
  rotateItem: (id) =>
    set((s) => ({
      placed: {
        ...s.placed,
        [id]: {
          ...s.placed[id],
          rot: (s.placed[id]?.rot === 0 ? 90 : 0) as 0 | 90,
        },
      },
    })),
  setOutfit: (slot, id) =>
    set((s) => ({ outfit: { ...s.outfit, [slot]: id } })),
  insertItem: (item, state) =>
    set((s) => ({
      catalog: { ...s.catalog, [item.id]: item },
      placed: { ...s.placed, [item.id]: state },
    })),
}));
