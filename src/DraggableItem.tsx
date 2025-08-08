import { useEffect, useState } from "react";
import * as PIXI from "pixi.js";
import { extend } from "@pixi/react";
import type { Item } from "./types";
import { GRID } from "./useItems";
import { degToRad, getRotatedDims, rotationOffsetPx } from "./rotation";

extend({
  Container: PIXI.Container,
  Sprite: PIXI.Sprite,
  Graphics: PIXI.Graphics,
  Text: PIXI.Text,
});

type Props = {
  item: Item;
  onMove: (x: number, y: number) => void;
  onRotate: () => void;
  onFoldClick: () => void;
  onStart?: () => void;
  onPreview?: (nx: number, ny: number, w: number, h: number) => void;
  onEnd?: () => void;
};

export function DraggableItem({
  item,
  onMove,
  onRotate,
  onFoldClick,
  onStart,
  onPreview,
  onEnd,
}: Props) {
  const DRAG_THRESHOLD_PX = 4;
  const [drag, setDrag] = useState<{
    dx: number;
    dy: number;
    active: boolean;
    startPx: number;
    startPy: number;
    moved: boolean;
  }>({ dx: 0, dy: 0, active: false, startPx: 0, startPy: 0, moved: false });
  const dims = getRotatedDims(item.gridW, item.gridH, item.rot);
  const w = dims.wCells * GRID;
  const h = dims.hCells * GRID;
  const baseW = item.gridW * GRID;
  const baseH = item.gridH * GRID;
  const [texture, setTexture] = useState<PIXI.Texture | null>(null);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    const url =
      item.folded && item.foldedAssetUrl ? item.foldedAssetUrl : item.assetUrl;
    PIXI.Assets.load(url)
      .then((tex: any) => setTexture(tex as PIXI.Texture))
      .catch(() => setTexture(PIXI.Texture.from(url)));
  }, [item.assetUrl, item.folded, item.foldedAssetUrl]);

  return (
    <pixiContainer
      x={item.x}
      y={item.y}
      eventMode="static"
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
      onPointerDown={(e: any) => {
        const parent = (e.currentTarget as any).parent;
        const pos = e.getLocalPosition(parent);
        setDrag({
          dx: pos.x - item.x,
          dy: pos.y - item.y,
          active: true,
          startPx: pos.x,
          startPy: pos.y,
          moved: false,
        });
        onStart && onStart();
      }}
      onPointerUp={() => {
        setDrag((prev) => {
          if (prev.active) {
            onEnd && onEnd();
          }
          return {
            dx: 0,
            dy: 0,
            active: false,
            startPx: 0,
            startPy: 0,
            moved: false,
          };
        });
      }}
      onPointerUpOutside={() => {
        setDrag((prev) => {
          if (prev.active) {
            onEnd && onEnd();
          }
          return {
            dx: 0,
            dy: 0,
            active: false,
            startPx: 0,
            startPy: 0,
            moved: false,
          };
        });
      }}
      onPointerMove={(e: any) => {
        if (!drag.active) return;
        const parent = (e.currentTarget as any).parent;
        const pos = e.getLocalPosition(parent);
        const movedBeyondThreshold =
          Math.abs(pos.x - drag.startPx) > DRAG_THRESHOLD_PX ||
          Math.abs(pos.y - drag.startPy) > DRAG_THRESHOLD_PX;
        if (!drag.moved && !movedBeyondThreshold) return;
        if (!drag.moved && movedBeyondThreshold) {
          setDrag((prev) => ({ ...prev, moved: true }));
        }
        const nx = pos.x - drag.dx;
        const ny = pos.y - drag.dy;
        onMove(nx, ny);
        onPreview && onPreview(nx, ny, w, h);
      }}
      onRightClick={onRotate}
    >
      {texture && (
        <pixiSprite
          texture={texture}
          x={rotationOffsetPx(item.rot, baseW, baseH).x}
          y={rotationOffsetPx(item.rot, baseW, baseH).y}
          width={item.folded ? GRID : baseW}
          height={item.folded ? GRID : baseH}
          rotation={degToRad(item.rot)}
          alpha={1}
          tint={item.color}
        />
      )}
      {hover && (
        <pixiContainer
          x={w - 18}
          y={-14}
          eventMode="static"
          onPointerDown={(e: any) => {
            e.stopPropagation();
            onRotate();
          }}
        >
          <pixiGraphics
            draw={(g) => {
              g.clear();
              g.beginFill(0x111111, 0.92);
              g.lineStyle(2, 0xffffff, 0.95);
              g.drawCircle(18, 18, 16);
              g.endFill();
            }}
          />
          <pixiText
            text="↻"
            x={9}
            y={3}
            style={new PIXI.TextStyle({ fill: 0xffffff, fontSize: 24 })}
          />
        </pixiContainer>
      )}
      {hover && item.foldable && !item.folded && (
        <pixiContainer
          x={w - 54}
          y={-14}
          eventMode="static"
          onPointerDown={(e: any) => {
            e.stopPropagation();
            onFoldClick();
          }}
        >
          <pixiGraphics
            draw={(g) => {
              g.clear();
              g.beginFill(0x111111, 0.92);
              g.lineStyle(2, 0xffffff, 0.95);
              g.drawCircle(18, 18, 16);
              g.endFill();
            }}
          />
          <pixiText
            text="F"
            x={12}
            y={4}
            style={
              new PIXI.TextStyle({
                fill: 0xffffff,
                fontSize: 20,
                fontWeight: "700",
              })
            }
          />
        </pixiContainer>
      )}
      {hover && item.foldable && item.folded && (
        <pixiContainer
          x={w - 54}
          y={-14}
          eventMode="static"
          onPointerDown={(e: any) => {
            e.stopPropagation();
            onFoldClick();
          }}
        >
          <pixiGraphics
            draw={(g) => {
              g.clear();
              g.beginFill(0x111111, 0.92);
              g.lineStyle(2, 0xffffff, 0.95);
              g.drawCircle(18, 18, 16);
              g.endFill();
            }}
          />
          <pixiText
            text="U"
            x={10}
            y={4}
            style={
              new PIXI.TextStyle({
                fill: 0xffffff,
                fontSize: 20,
                fontWeight: "700",
              })
            }
          />
        </pixiContainer>
      )}
      {hover && item.foldable && item.foldSequence && (
        <pixiText
          text={`Step ${Math.min(
            (item.foldProgress ?? 0) + 1,
            item.foldSequence.length
          )}/${item.foldSequence.length}: ${
            item.foldSequence[item.foldProgress ?? 0] ?? "done"
          }`}
          x={Math.max(0, w - 180)}
          y={-36}
          style={
            new PIXI.TextStyle({
              fill: 0x111111,
              fontSize: 14,
              fontWeight: "600",
            })
          }
        />
      )}
    </pixiContainer>
  );
}
