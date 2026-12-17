import type { Point } from './camera';
import { UNIT_RADIUS, type Box, type UnitView } from './selection';

// Placeholder art: a colored circle per unit.
const UNIT_COLOR = '#b8452f';
const OUTLINE_COLOR = '#15191a';
const SELECTION_COLOR = '#e9ece6';

/** Draws units on top of the map. `camera` and `tileSize` are the same as for `drawMap`. */
export function drawUnits(
  ctx: CanvasRenderingContext2D,
  units: readonly UnitView[],
  selected: ReadonlySet<number>,
  camera: Point,
  tileSize: number,
): void {
  ctx.lineWidth = tileSize / 16;
  for (const unit of units) {
    const x = (unit.x - camera.x) * tileSize;
    const y = (unit.y - camera.y) * tileSize;
    ctx.beginPath();
    ctx.arc(x, y, UNIT_RADIUS * tileSize, 0, 2 * Math.PI);
    ctx.fillStyle = UNIT_COLOR;
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
    if (selected.has(unit.id)) {
      ctx.beginPath();
      ctx.arc(x, y, (UNIT_RADIUS + 0.1) * tileSize, 0, 2 * Math.PI);
      ctx.strokeStyle = SELECTION_COLOR;
      ctx.stroke();
    }
  }
}

export function drawSelectionBox(
  ctx: CanvasRenderingContext2D,
  { from, to }: Box,
  camera: Point,
  tileSize: number,
): void {
  ctx.lineWidth = tileSize / 16;
  ctx.strokeStyle = SELECTION_COLOR;
  ctx.strokeRect(
    (from.x - camera.x) * tileSize,
    (from.y - camera.y) * tileSize,
    (to.x - from.x) * tileSize,
    (to.y - from.y) * tileSize,
  );
}
