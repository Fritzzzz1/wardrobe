import * as PIXI from "pixi.js";
import { extend } from "@pixi/react";
import { GRID } from "./useItems";

extend({ Graphics: PIXI.Graphics, Container: PIXI.Container, Text: PIXI.Text });

// Coordinates for the bottom section (200px high)
export const ROD_Y = 50; // Position within the 200px bottom section
export const AVATAR_CENTER_X = 120;
export const ROD_X = AVATAR_CENTER_X + 160;
export const ROD_W = 4 * GRID + 24;

export const rodSlots = [0, 1, 2, 3].map((i) => ({
  id: `rod-${i}`,
  x: ROD_X + 24 + i * GRID,
  y: ROD_Y + 8,
}));

export const AVATAR_BASE_Y = 140; // Position within the 200px bottom section

export const avatarSlots = {
  HAT: { id: "avatar-HAT", x: AVATAR_CENTER_X, y: AVATAR_BASE_Y - 88 },
  TOP: { id: "avatar-TOP", x: AVATAR_CENTER_X, y: AVATAR_BASE_Y - 10 },
  BOTTOM: { id: "avatar-BOTTOM", x: AVATAR_CENTER_X, y: AVATAR_BASE_Y + 58 },
  FOOTWEAR: {
    id: "avatar-FOOTWEAR",
    x: AVATAR_CENTER_X,
    y: AVATAR_BASE_Y + 98,
  },
  OUTER: { id: "avatar-OUTER", x: AVATAR_CENTER_X, y: AVATAR_BASE_Y - 6 },
  ACCESSORY: {
    id: "avatar-ACCESSORY",
    x: AVATAR_CENTER_X + 54,
    y: AVATAR_BASE_Y - 6,
  },
};

export function BottomSection() {
  return (
    <pixiContainer>
      {/* Hanging rod */}
      <pixiGraphics
        draw={(g) => {
          g.clear();
          // Support posts
          g.lineStyle(3, 0x2c3e50, 1);
          g.beginFill(0x8b7355, 1);
          g.drawRoundedRect(ROD_X - 8, ROD_Y - 12, 12, 64, 4);
          g.drawRoundedRect(ROD_X + ROD_W - 4, ROD_Y - 12, 12, 64, 4);
          g.endFill();
          // Rod
          g.lineStyle(8, 0x8b7355, 1);
          g.moveTo(ROD_X, ROD_Y);
          g.lineTo(ROD_X + ROD_W, ROD_Y);
          // Hooks at slot positions
          rodSlots.forEach((s) => {
            g.lineStyle(3, 0x2c3e50, 1);
            g.moveTo(s.x, ROD_Y);
            g.lineTo(s.x, ROD_Y + 18);
            g.arc(s.x - 6, ROD_Y + 18, 6, 0, Math.PI, true);
          });
        }}
      />

      {/* Avatar silhouette */}
      <pixiGraphics
        draw={(g) => {
          g.clear();
          g.lineStyle(3, 0x2c3e50, 1);
          g.beginFill(0xf5f1e8, 1);
          // Head
          g.drawCircle(AVATAR_CENTER_X, AVATAR_BASE_Y - 88, 22);
          // Torso
          g.drawRoundedRect(
            AVATAR_CENTER_X - 30,
            AVATAR_BASE_Y - 52,
            60,
            70,
            12
          );
          // Legs
          g.drawRoundedRect(
            AVATAR_CENTER_X - 24,
            AVATAR_BASE_Y + 18,
            18,
            40,
            8
          );
          g.drawRoundedRect(AVATAR_CENTER_X + 6, AVATAR_BASE_Y + 18, 18, 40, 8);
          // Feet base
          g.drawRoundedRect(
            AVATAR_CENTER_X - 30,
            AVATAR_BASE_Y + 62,
            28,
            10,
            5
          );
          g.drawRoundedRect(AVATAR_CENTER_X + 2, AVATAR_BASE_Y + 62, 28, 10, 5);
          g.endFill();
          // Slot hint dots
          const dot = (x: number, y: number) => {
            g.beginFill(0x3b82f6, 0.2);
            g.drawCircle(x, y, 6);
            g.endFill();
          };
          dot(avatarSlots.HAT.x, avatarSlots.HAT.y);
          dot(avatarSlots.TOP.x, avatarSlots.TOP.y);
          dot(avatarSlots.BOTTOM.x, avatarSlots.BOTTOM.y);
          dot(avatarSlots.FOOTWEAR.x, avatarSlots.FOOTWEAR.y);
        }}
      />

      {/* Labels */}
      <pixiText
        text="Rod"
        x={ROD_X}
        y={ROD_Y - 30}
        style={
          new PIXI.TextStyle({
            fill: 0x2c3e50,
            fontSize: 14,
            fontWeight: "600",
          })
        }
      />
      <pixiText
        text="Avatar"
        x={AVATAR_CENTER_X - 28}
        y={AVATAR_BASE_Y - 120}
        style={
          new PIXI.TextStyle({
            fill: 0x2c3e50,
            fontSize: 14,
            fontWeight: "600",
          })
        }
      />
    </pixiContainer>
  );
}
