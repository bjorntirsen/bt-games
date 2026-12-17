import { createState, step, type GameState, type World } from '@bt-games/rts-sim';
import unitTypes from '../content/units.json';
import { clampCamera, type Point } from './camera';
import { drawMap } from './draw-map';
import { drawSelectionBox, drawUnits } from './draw-units';
import { threeLakes } from './maps';
import { trackPointerInput } from './pointer-input';
import { trackScrollInput } from './scroll-input';
import { isClick, selectUnits } from './selection';
import { advanceLoop, startLoop, unitViews } from './tick-loop';

const TILE_SIZE_CSS_PX = 32;
const SCROLL_TILES_PER_SECOND = 25;
/** Most time to catch up on in one frame, so the game pauses while its tab is hidden. */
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
const map = threeLakes.tiles;
const world: World = { map, unitTypes };
const readScrollDirection = trackScrollInput();
const readSelectionBox = trackPointerInput(canvas, {
  toMap,
  onSelect: (box) => {
    selected = selectUnits(unitViews(loop), box);
  },
  onOrder: (target) => {
    if (selected.size > 0) {
      orders.push({ unitIds: [...selected], x: Math.floor(target.x), y: Math.floor(target.y) });
    }
  },
});

/** Orders given since the last tick. They become commands on the next one. */
let orders: { unitIds: number[]; x: number; y: number }[] = [];
let loop = startLoop(createState(map, threeLakes.units));
let camera: Point = { x: 0, y: 0 };
let selected: ReadonlySet<number> = new Set();
let tileSize = TILE_SIZE_CSS_PX;
let lastFrameTime = performance.now();

function toMap(point: Point): Point {
  const scale = window.devicePixelRatio / tileSize;
  return { x: camera.x + point.x * scale, y: camera.y + point.y * scale };
}

function runTick(state: GameState): GameState {
  const commands = orders.map((order) => ({ type: 'move' as const, tick: state.tick, ...order }));
  orders = [];
  return step(world, state, commands);
}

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

  loop = advanceLoop(loop, seconds, runTick);

  const direction = readScrollDirection();
  const distance = SCROLL_TILES_PER_SECOND * seconds;
  camera = clampCamera(
    { x: camera.x + direction.x * distance, y: camera.y + direction.y * distance },
    map,
    { width: canvas.width / tileSize, height: canvas.height / tileSize },
  );

  drawMap(ctx, map, camera, tileSize);
  drawUnits(ctx, unitViews(loop), selected, camera, tileSize);
  const box = readSelectionBox();
  if (box && !isClick(box)) {
    drawSelectionBox(ctx, box, camera, tileSize);
  }
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);
