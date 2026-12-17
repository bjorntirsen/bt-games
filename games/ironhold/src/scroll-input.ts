import { scrollDirection, type Point } from './camera';

const SCROLL_KEYS: ReadonlySet<string> = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
]);

/** Listens for arrow keys and the mouse, and returns a function that reads the scroll direction. */
export function trackScrollInput(): () => Point {
  const heldKeys = new Set<string>();
  let pointer: Point | null = null;

  window.addEventListener('keydown', (event) => {
    // Leave browser shortcuts alone. Also let go of held keys, since macOS sends no keyup for a key
    // that is released while Command is down.
    if (event.metaKey || event.ctrlKey || event.altKey) {
      heldKeys.clear();
      return;
    }
    if (SCROLL_KEYS.has(event.key)) {
      heldKeys.add(event.key);
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    heldKeys.delete(event.key);
  });

  window.addEventListener('pointermove', (event) => {
    // A finger near the edge is not a request to scroll.
    pointer = event.pointerType === 'mouse' ? { x: event.clientX, y: event.clientY } : null;
  });
  document.documentElement.addEventListener('pointerleave', () => {
    pointer = null;
  });

  // Without focus, the events that would stop the scrolling may never arrive.
  window.addEventListener('blur', () => {
    heldKeys.clear();
    pointer = null;
  });

  return () =>
    scrollDirection(heldKeys, pointer, { width: window.innerWidth, height: window.innerHeight });
}
