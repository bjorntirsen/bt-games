import { terrainAt, type Terrain, type TileMap } from '@bt-games/rts-sim';
import type { Point } from './camera';

// Placeholder art: one flat color per terrain.
const TERRAIN_COLORS: Record<Terrain, string> = {
  grass: '#3f5d3a',
  water: '#2f5f7d',
  trees: '#223d25',
  'gold-mine': '#e5b454',
};

/**
 * Draws the part of the map that is in view. `camera` is the top-left corner of the view in tiles,
 * and `tileSize` is in whole canvas pixels.
 */
export function drawMap(
  ctx: CanvasRenderingContext2D,
  map: TileMap,
  camera: Point,
  tileSize: number,
): void {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);

  // Whole pixels, so that no seams show between tiles.
  const left = Math.round(camera.x * tileSize);
  const top = Math.round(camera.y * tileSize);
  const firstColumn = Math.max(0, Math.floor(left / tileSize));
  const firstRow = Math.max(0, Math.floor(top / tileSize));
  const endColumn = Math.min(map.width, Math.ceil((left + width) / tileSize));
  const endRow = Math.min(map.height, Math.ceil((top + height) / tileSize));

  for (let y = firstRow; y < endRow; y++) {
    for (let x = firstColumn; x < endColumn; x++) {
      ctx.fillStyle = TERRAIN_COLORS[terrainAt(map, x, y)];
      ctx.fillRect(x * tileSize - left, y * tileSize - top, tileSize, tileSize);
    }
  }
}
