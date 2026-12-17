export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Size {
  readonly width: number;
  readonly height: number;
}

/** How close to the window edge the pointer must be to scroll, in CSS pixels. */
const EDGE_SIZE = 16;

/**
 * Direction to scroll in, with -1, 0 or 1 per axis.
 *
 * `pointer` and `viewport` are in CSS pixels. `pointer` is null when it is outside the window.
 */
export function scrollDirection(
  heldKeys: ReadonlySet<string>,
  pointer: Point | null,
  viewport: Size,
): Point {
  const left = heldKeys.has('ArrowLeft') || (pointer !== null && pointer.x < EDGE_SIZE);
  const right =
    heldKeys.has('ArrowRight') || (pointer !== null && pointer.x >= viewport.width - EDGE_SIZE);
  const up = heldKeys.has('ArrowUp') || (pointer !== null && pointer.y < EDGE_SIZE);
  const down =
    heldKeys.has('ArrowDown') || (pointer !== null && pointer.y >= viewport.height - EDGE_SIZE);
  return { x: Number(right) - Number(left), y: Number(down) - Number(up) };
}

/**
 * Keeps the view inside the map. `camera` is the top-left corner of the view, and everything is in
 * tiles. A map that is smaller than the view is centered, which gives a negative position.
 */
export function clampCamera(camera: Point, map: Size, view: Size): Point {
  return {
    x: clampAxis(camera.x, map.width, view.width),
    y: clampAxis(camera.y, map.height, view.height),
  };
}

function clampAxis(position: number, mapLength: number, viewLength: number): number {
  const max = mapLength - viewLength;
  return max < 0 ? max / 2 : Math.min(Math.max(position, 0), max);
}
