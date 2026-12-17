import type { Point } from './camera';

/** A unit as it is shown on screen, with its center in tiles. */
export interface UnitView extends Point {
  readonly id: number;
}

/** Two opposite corners of a box on the map, in tiles. */
export interface Box {
  readonly from: Point;
  readonly to: Point;
}

/** Radius of a unit on screen, in tiles. */
export const UNIT_RADIUS = 0.4;

/** A drag shorter than this, in tiles, counts as a click. */
const CLICK_TOLERANCE = 0.15;

/** IDs of the units that a click or a dragged box selects. */
export function selectUnits(units: readonly UnitView[], box: Box): ReadonlySet<number> {
  if (isClick(box)) {
    const unit = unitAt(units, box.to);
    return new Set(unit ? [unit.id] : []);
  }
  return new Set(units.filter((unit) => touchesBox(unit, box)).map((unit) => unit.id));
}

export function isClick({ from, to }: Box): boolean {
  return Math.abs(to.x - from.x) < CLICK_TOLERANCE && Math.abs(to.y - from.y) < CLICK_TOLERANCE;
}

function unitAt(units: readonly UnitView[], point: Point): UnitView | undefined {
  let closest: UnitView | undefined;
  let closestDistance = UNIT_RADIUS;
  for (const unit of units) {
    const distance = Math.hypot(unit.x - point.x, unit.y - point.y);
    // On a tie the last unit wins, since it is drawn on top.
    if (distance <= closestDistance) {
      closest = unit;
      closestDistance = distance;
    }
  }
  return closest;
}

function touchesBox(unit: UnitView, { from, to }: Box): boolean {
  // Distance from the unit's center to the nearest point in the box.
  const dx = unit.x - clamp(unit.x, Math.min(from.x, to.x), Math.max(from.x, to.x));
  const dy = unit.y - clamp(unit.y, Math.min(from.y, to.y), Math.max(from.y, to.y));
  return Math.hypot(dx, dy) <= UNIT_RADIUS;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
