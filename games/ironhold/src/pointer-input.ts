import type { Point } from './camera';
import type { Box } from './selection';

interface PointerActions {
  /** Converts a position in the window, in CSS pixels, to a position on the map, in tiles. */
  toMap(point: Point): Point;
  onSelect(box: Box): void;
  onOrder(target: Point): void;
}

/**
 * Listens for clicks and drags with the main button, and for right-clicks. Returns a function that
 * reads the box being dragged, or null when there is none.
 */
export function trackPointerInput(
  canvas: HTMLCanvasElement,
  { toMap, onSelect, onOrder }: PointerActions,
): () => Box | null {
  // The start is a place on the map, so it stays put when the view scrolls during a drag. The
  // pointer is a place in the window, so the box grows when the view scrolls under it.
  let drag: { pointerId: number; from: Point; pointer: Point } | null = null;

  canvas.addEventListener('pointerdown', (event) => {
    // On macOS, Control-click is a right-click.
    if (event.button !== 0 || event.ctrlKey || drag) {
      return;
    }
    // Keep getting events when the pointer leaves the window during a drag.
    canvas.setPointerCapture(event.pointerId);
    const pointer = { x: event.clientX, y: event.clientY };
    drag = { pointerId: event.pointerId, from: toMap(pointer), pointer };
  });
  canvas.addEventListener('pointermove', (event) => {
    if (drag?.pointerId === event.pointerId) {
      drag.pointer = { x: event.clientX, y: event.clientY };
    }
  });
  canvas.addEventListener('pointerup', (event) => {
    if (drag?.pointerId === event.pointerId) {
      onSelect({ from: drag.from, to: toMap({ x: event.clientX, y: event.clientY }) });
      drag = null;
    }
  });
  // Also fires after pointerup, when the drag is already done.
  canvas.addEventListener('lostpointercapture', (event) => {
    if (drag?.pointerId === event.pointerId) {
      drag = null;
    }
  });

  // Covers Control-click on macOS as well as the right button.
  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    onOrder(toMap({ x: event.clientX, y: event.clientY }));
  });

  return () => drag && { from: drag.from, to: toMap(drag.pointer) };
}
