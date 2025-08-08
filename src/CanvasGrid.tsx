import * as PIXI from "pixi.js";
import { extend } from "@pixi/react";
import { GRID, CANVAS_W } from "./useItems";

extend({ Graphics: PIXI.Graphics });

export function CanvasGrid() {
  const GRID_ROWS = 10;
  const GRID_HEIGHT = GRID_ROWS * GRID;

  return (
    <pixiGraphics
      draw={(g) => {
        g.clear();
        // Draw grid for 10 rows
        for (let y = 0; y < GRID_HEIGHT; y += GRID) {
          for (let x = 0; x < CANVAS_W; x += GRID) {
            g.beginFill(0xf3ece0);
            g.drawRect(x, y, GRID, GRID);
            g.endFill();
            g.lineStyle(3, 0x000000, 0.95);
            g.drawRect(x + 0.5, y + 0.5, GRID - 1, GRID - 1);
            g.lineStyle(1.5, 0x000000, 1);
            g.drawRect(x + 3, y + 3, GRID - 6, GRID - 6);
            g.lineStyle(2, 0xffffff, 0.22);
            g.moveTo(x + 2, y + GRID - 3);
            g.lineTo(x + 2, y + 2);
            g.lineTo(x + GRID - 3, y + 2);
            g.lineStyle(2, 0x000000, 0.2);
            g.moveTo(x + GRID - 2, y + 2);
            g.lineTo(x + GRID - 2, y + GRID - 2);
            g.lineTo(x + 2, y + GRID - 2);
          }
        }
        // Outer border
        g.lineStyle(2, 0x000000, 0.25);
        g.drawRoundedRect(0.5, 0.5, CANVAS_W - 1, GRID_HEIGHT - 1, 8);
      }}
    />
  );
}
