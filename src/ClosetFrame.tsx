import * as PIXI from "pixi.js";
import { extend } from "@pixi/react";
import { closetRect, CLOSET_ROWS, CLOSET_COLS, GRID } from "./useItems";

extend({ Graphics: PIXI.Graphics });

export function ClosetFrame() {
  return (
    <pixiGraphics
      draw={(g) => {
        g.clear();
        g.lineStyle(2, 0x8b7355, 1);
        g.drawRoundedRect(
          closetRect.x - 8,
          closetRect.y - 8,
          closetRect.w + 16,
          closetRect.h + 16,
          12
        );
        g.lineStyle(3, 0x000000, 1);
        g.drawRoundedRect(
          closetRect.x + 0.5,
          closetRect.y + 0.5,
          closetRect.w - 1,
          closetRect.h - 1,
          8
        );
        for (let r = 0; r < CLOSET_ROWS; r++) {
          for (let c = 0; c < CLOSET_COLS; c++) {
            const x = closetRect.x + c * GRID;
            const y = closetRect.y + r * GRID;
            g.lineStyle(2, 0x000000, 1);
            g.drawRect(x + 0.5, y + 0.5, GRID - 1, GRID - 1);
            g.lineStyle(1, 0x000000, 1);
            g.drawRect(x + 3, y + 3, GRID - 6, GRID - 6);
            g.lineStyle(2, 0xffffff, 0.25);
            g.moveTo(x + 2, y + GRID - 3);
            g.lineTo(x + 2, y + 2);
            g.lineTo(x + GRID - 3, y + 2);
            g.lineStyle(2, 0x000000, 0.18);
            g.moveTo(x + GRID - 2, y + 2);
            g.lineTo(x + GRID - 2, y + GRID - 2);
            g.lineTo(x + 2, y + GRID - 2);
          }
        }
      }}
    />
  );
}
