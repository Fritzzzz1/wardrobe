import { Application, extend } from "@pixi/react";
import { useState } from "react";
import * as PIXI from "pixi.js";
import "./App.css";
import { theme } from "./theme";
import { RightPanel, Tutorial } from "./ui";
import { DraggableItem } from "./DraggableItem";
import { CanvasGrid } from "./CanvasGrid";
import { ClosetFrame } from "./ClosetFrame";
import { useItems, GRID, CANVAS_W } from "./useItems";
import { getRotatedDims, nextRightAngle } from "./rotation";
import { clampToCanvas, snapToGrid } from "./grid";
import { BottomSection, rodSlots, avatarSlots, ROD_Y } from "./BottomSection";
import type { Item } from "./types";

// Register Pixi classes for prefixed JSX elements
extend({
  Container: PIXI.Container,
  Graphics: PIXI.Graphics,
  Text: PIXI.Text,
  Sprite: PIXI.Sprite,
});

// Types moved to types.ts

// sizes moved to useItems

// extracted components used below

// (unused Panel removed)

function App() {
  const { items, update } = useItems();
  const [ghost, setGhost] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
    valid: boolean;
  } | null>(null);
  const [dragging, setDragging] = useState<{
    id: string;
    startX: number;
    startY: number;
  } | null>(null);

  // using shared snapToGrid and clampToCanvas utilities

  function enumerateCells(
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

  function buildOccupiedSet(excludeId?: string) {
    const occupied = new Set<string>();
    for (const it of items) {
      if (it.id === excludeId) continue;
      const wCells = it.rot === 0 ? it.gridW : it.gridH;
      const hCells = it.rot === 0 ? it.gridH : it.gridW;
      const cells = enumerateCells(it.x, it.y, wCells, hCells);
      for (const c of cells) occupied.add(c);
    }
    return occupied;
  }

  function isPlacementFree(
    excludeId: string,
    xPx: number,
    yPx: number,
    wCells: number,
    hCells: number
  ) {
    const occ = buildOccupiedSet(excludeId);
    const cells = enumerateCells(xPx, yPx, wCells, hCells);
    return cells.every((c) => !occ.has(c));
  }

  // placement handled inline onEnd with collision check

  function isRodSlotOccupied(slotId: string) {
    return items.some(
      (it) => it.attachedTo === "rod" && it.attachedSlotId === slotId
    );
  }

  function isAvatarSlotOccupied(slotId: string) {
    return items.some(
      (it) => it.attachedTo === "avatar" && it.attachedSlotId === slotId
    );
  }

  function findNearestRodSlot(x: number, y: number) {
    // Check proximity to hook area
    const MAX_DX = GRID * 0.75;
    const MAX_DY = GRID * 0.9;
    let best: { id: string; x: number; y: number; d: number } | null = null;
    for (const s of rodSlots) {
      const dx = Math.abs(x - s.x);
      const dy = Math.abs(y - (ROD_Y + 8));
      if (dx <= MAX_DX && dy <= MAX_DY && !isRodSlotOccupied(s.id)) {
        const d = dx + dy;
        if (!best || d < best.d) best = { id: s.id, x: s.x, y: s.y, d };
      }
    }
    return best;
  }

  function findAvatarSlotForCategory(
    category: Item["wearCategory"],
    x: number,
    y: number
  ) {
    if (!category) return null;
    const slot = (avatarSlots as any)[category];
    if (!slot) return null;
    const MAX_D = GRID * 1.1;
    const dx = Math.abs(x - slot.x);
    const dy = Math.abs(y - slot.y);
    if (dx <= MAX_D && dy <= MAX_D && !isAvatarSlotOccupied(slot.id)) {
      return slot;
    }
    return null;
  }

  const GRID_ROWS = 10;
  const GRID_HEIGHT = GRID_ROWS * GRID; // 10 rows * 48px = 480px

  // Calculate bottom height to fill remaining viewport space
  // Assuming viewport height around 800px, minus grid (480px) and gaps (36px)
  const BOTTOM_HEIGHT_PX = 284; // This will be dynamically adjusted by the flex container

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 320px",
        gap: 12,
        height: "100vh",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {/* Top Grid Section */}
        <Application
          width={CANVAS_W}
          height={GRID_HEIGHT}
          background={theme.colors.background}
        >
          <pixiContainer>
            <CanvasGrid />
            <ClosetFrame />

            {ghost && (
              <pixiGraphics
                draw={(g) => {
                  g.clear();
                  const stroke = ghost.valid ? 0x3b82f6 : 0xef4444;
                  const fill = ghost.valid ? 0x3b82f6 : 0xef4444;
                  g.lineStyle(2, stroke, 1);
                  g.beginFill(fill, 0.15);
                  g.drawRoundedRect(ghost.x, ghost.y, ghost.w, ghost.h, 8);
                  g.endFill();
                }}
              />
            )}

            {items
              .filter((it) => !it.attachedTo) // Only show unattached items in grid
              .map((it) => (
                <DraggableItem
                  key={it.id}
                  item={it}
                  onMove={(x, y) => {
                    const { wCells, hCells } = getRotatedDims(
                      it.gridW,
                      it.gridH,
                      it.rot
                    );
                    const clamped = clampToCanvas(
                      x,
                      y,
                      wCells * GRID,
                      hCells * GRID
                    );
                    update(it.id, { x: clamped.x, y: clamped.y });
                  }}
                  onRotate={() => {
                    const nextRot = nextRightAngle(it.rot);
                    const nextDims = getRotatedDims(
                      it.gridW,
                      it.gridH,
                      nextRot
                    );
                    const clamped = clampToCanvas(
                      it.x,
                      it.y,
                      nextDims.wCells * GRID,
                      nextDims.hCells * GRID
                    );
                    const s = snapToGrid(clamped.x, clamped.y);
                    update(it.id, { rot: nextRot, x: s.x, y: s.y });
                  }}
                  onFoldClick={() => {
                    if (!it.foldable) return;
                    if (it.folded) {
                      update(it.id, {
                        folded: false,
                        foldProgress: 0,
                        rot: 0,
                        gridW: it.baseGridW ?? it.gridW,
                        gridH: it.baseGridH ?? it.gridH,
                      });
                      return;
                    }
                    const progress = (it.foldProgress ?? 0) + 1;
                    const seqLen = it.foldSequence?.length ?? 0;
                    if (progress >= seqLen && seqLen > 0) {
                      const snapped = snapToGrid(it.x, it.y);
                      update(it.id, {
                        folded: true,
                        foldProgress: seqLen,
                        rot: 0,
                        gridW: 1,
                        gridH: 1,
                        x: snapped.x,
                        y: snapped.y,
                      });
                    } else {
                      update(it.id, { foldProgress: progress });
                    }
                  }}
                  onStart={() => {
                    setDragging({ id: it.id, startX: it.x, startY: it.y });
                  }}
                  onPreview={(nx, ny, w, h) => {
                    const { wCells, hCells } = getRotatedDims(
                      it.gridW,
                      it.gridH,
                      it.rot
                    );
                    const clamped = clampToCanvas(
                      nx,
                      ny,
                      wCells * GRID,
                      hCells * GRID
                    );
                    const s = snapToGrid(clamped.x, clamped.y);
                    const valid = isPlacementFree(
                      it.id,
                      s.x,
                      s.y,
                      wCells,
                      hCells
                    );
                    setGhost({ x: s.x, y: s.y, w, h, valid });
                  }}
                  onEnd={() => {
                    const dims = getRotatedDims(it.gridW, it.gridH, it.rot);
                    const wPx = dims.wCells * GRID;
                    const hPx = dims.hCells * GRID;

                    // Otherwise, snap to grid with collision
                    const clamped = clampToCanvas(it.x, it.y, wPx, hPx);
                    const s = snapToGrid(clamped.x, clamped.y);
                    const valid = isPlacementFree(
                      it.id,
                      s.x,
                      s.y,
                      dims.wCells,
                      dims.hCells
                    );
                    if (valid) {
                      update(it.id, { x: s.x, y: s.y });
                    } else if (dragging && dragging.id === it.id) {
                      const back = snapToGrid(dragging.startX, dragging.startY);
                      update(it.id, { x: back.x, y: back.y });
                    }
                    setGhost(null);
                    setDragging(null);
                  }}
                />
              ))}
          </pixiContainer>
        </Application>

        {/* Bottom Section */}
        <div style={{ flex: 1 }}>
          <Application
            width={CANVAS_W}
            height={BOTTOM_HEIGHT_PX}
            background={theme.colors.panel}
          >
            <pixiContainer>
              <BottomSection />

              {items
                .filter((it) => it.attachedTo) // Only show attached items in bottom
                .map((it) => (
                  <DraggableItem
                    key={it.id}
                    item={it}
                    onMove={(x, y) => {
                      update(it.id, { x, y });
                    }}
                    onRotate={() => {
                      const nextRot = nextRightAngle(it.rot);
                      update(it.id, { rot: nextRot });
                    }}
                    onFoldClick={() => {
                      if (!it.foldable) return;
                      if (it.folded) {
                        update(it.id, {
                          folded: false,
                          foldProgress: 0,
                          rot: 0,
                          gridW: it.baseGridW ?? it.gridW,
                          gridH: it.baseGridH ?? it.gridH,
                        });
                        return;
                      }
                      const progress = (it.foldProgress ?? 0) + 1;
                      const seqLen = it.foldSequence?.length ?? 0;
                      if (progress >= seqLen && seqLen > 0) {
                        update(it.id, {
                          folded: true,
                          foldProgress: seqLen,
                          rot: 0,
                          gridW: 1,
                          gridH: 1,
                        });
                      } else {
                        update(it.id, { foldProgress: progress });
                      }
                    }}
                    onStart={() => {
                      setDragging({ id: it.id, startX: it.x, startY: it.y });
                      // Detach from rod/avatar when starting a drag
                      update(it.id, {
                        attachedTo: undefined,
                        attachedSlotId: undefined,
                      });
                    }}
                    onPreview={(_nx, _ny, _w, _h) => {
                      // No preview in bottom section for now
                    }}
                    onEnd={() => {
                      const dims = getRotatedDims(it.gridW, it.gridH, it.rot);
                      const wPx = dims.wCells * GRID;
                      const hPx = dims.hCells * GRID;

                      // Try rod snap (for hangable items)
                      if (it.hangable) {
                        const midTopX = it.x + wPx / 2;
                        const midTopY = it.y + 8;
                        const slot = findNearestRodSlot(midTopX, midTopY);
                        if (slot) {
                          update(it.id, {
                            x: Math.round(slot.x - wPx / 2),
                            y: Math.round(slot.y),
                            attachedTo: "rod",
                            attachedSlotId: slot.id,
                          });
                          setGhost(null);
                          setDragging(null);
                          return;
                        }
                      }

                      // Try avatar snap (by wear category)
                      if (it.wearCategory) {
                        const centerX = it.x + wPx / 2;
                        const centerY = it.y + hPx / 2;
                        const slot = findAvatarSlotForCategory(
                          it.wearCategory,
                          centerX,
                          centerY
                        );
                        if (slot) {
                          update(it.id, {
                            x: Math.round(slot.x - wPx / 2),
                            y: Math.round(slot.y - hPx / 2),
                            attachedTo: "avatar",
                            attachedSlotId: slot.id,
                          });
                          setGhost(null);
                          setDragging(null);
                          return;
                        }
                      }

                      // If no snap, item should return to grid - need to move it back
                      // For now, keep it in current position in bottom area
                      setGhost(null);
                      setDragging(null);
                    }}
                  />
                ))}
            </pixiContainer>
          </Application>
        </div>
      </div>

      <RightPanel>
        <h2>Morning: Organizer Prototype</h2>
        <p>
          Drag items. Right‑click to rotate. Items snap to shelves, rod (if
          hangable), and shoe rack.
        </p>
        <ul>
          <li>
            Goal: place neatly, then we'll add scoring (color harmony, outfit
            pick).
          </li>
          <li>Next: ghost previews, collision, neat-stack bonus.</li>
        </ul>
        <Tutorial steps={["Right sleeve", "Left sleeve", "Hem"]} />
      </RightPanel>
    </div>
  );
}

export default App;
