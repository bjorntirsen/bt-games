import { drawMap } from './draw-map';
import { threeLakes } from './maps';

const TILE_SIZE_CSS_PX = 32;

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

function render(): void {
  // Draw in device pixels so the tiles stay sharp on high-density screens.
  const scale = window.devicePixelRatio;
  canvas.width = Math.round(window.innerWidth * scale);
  canvas.height = Math.round(window.innerHeight * scale);

  drawMap(ctx, threeLakes, Math.max(1, Math.round(TILE_SIZE_CSS_PX * scale)));
}

window.addEventListener('resize', render);
render();
