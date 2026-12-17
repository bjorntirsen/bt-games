import { clampCamera, type Point } from './camera';
import { drawMap } from './draw-map';
import { threeLakes } from './maps';
import { trackScrollInput } from './scroll-input';

const TILE_SIZE_CSS_PX = 32;
const SCROLL_TILES_PER_SECOND = 25;
/** Longest step to scroll in one frame, so the view does not jump after a pause. */
const MAX_FRAME_SECONDS = 0.1;

function getCanvas(): HTMLCanvasElement {
  const element = document.getElementById('game');
  if (!(element instanceof HTMLCanvasElement)) {
    throw new Error('Canvas #game not found');
  }
  return element;
}

function getContext(target: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = target.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2D is not available');
  }
  return context;
}

const canvas = getCanvas();
const ctx = getContext(canvas);
const readScrollDirection = trackScrollInput();

let camera: Point = { x: 0, y: 0 };
let tileSize = TILE_SIZE_CSS_PX;
let lastFrameTime = performance.now();

function resize(): void {
  // Draw in device pixels so the tiles stay sharp on high-density screens.
  const scale = window.devicePixelRatio;
  canvas.width = Math.round(window.innerWidth * scale);
  canvas.height = Math.round(window.innerHeight * scale);
  tileSize = Math.max(1, Math.round(TILE_SIZE_CSS_PX * scale));
}

function frame(time: number): void {
  // The first frame can carry a timestamp from just before the script ran.
  const seconds = Math.min(Math.max(0, time - lastFrameTime) / 1000, MAX_FRAME_SECONDS);
  lastFrameTime = time;

  const direction = readScrollDirection();
  const distance = SCROLL_TILES_PER_SECOND * seconds;
  camera = clampCamera(
    { x: camera.x + direction.x * distance, y: camera.y + direction.y * distance },
    threeLakes,
    { width: canvas.width / tileSize, height: canvas.height / tileSize },
  );

  drawMap(ctx, threeLakes, camera, tileSize);
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);
