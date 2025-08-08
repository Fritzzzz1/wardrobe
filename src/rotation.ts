export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function nextRightAngle(deg: number): number {
  return (Math.round(deg / 90) * 90 + 90) % 360;
}

export function isSwapped(deg: number): boolean {
  return Math.abs(deg % 180) === 90;
}

export function getRotatedDims(
  gridW: number,
  gridH: number,
  rotDeg: number
): { wCells: number; hCells: number } {
  if (isSwapped(rotDeg)) return { wCells: gridH, hCells: gridW };
  return { wCells: gridW, hCells: gridH };
}

export function rotationOffsetPx(
  rotDeg: number,
  baseW: number,
  baseH: number
): { x: number; y: number } {
  const r = ((rotDeg % 360) + 360) % 360;
  if (r === 0) return { x: 0, y: 0 };
  if (r === 90) return { x: baseH, y: 0 };
  if (r === 180) return { x: baseW, y: baseH };
  if (r === 270) return { x: 0, y: baseW };
  return { x: 0, y: 0 };
}
