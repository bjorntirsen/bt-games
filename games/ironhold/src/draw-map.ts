import { terrainAt, type Terrain, type TileMap } from '@bt-games/rts-sim';

// Placeholder art: one flat color per terrain.
const TERRAIN_COLORS: Record<Terrain, string> = {
  grass: '#3f5d3a',
  water: '#2f5f7d',
  trees: '#223d25',
  'gold-mine': '#e5b454',
};

/** Draws the map from its top-left corner. `tileSize` is in whole canvas pixels. */
export function drawMap(ctx: CanvasRenderingContext2D, map: TileMap, tileSize: number): void {
  const columns = Math.min(map.width, Math.ceil(ctx.canvas.width / tileSize));
  const rows = Math.min(map.height, Math.ceil(ctx.canvas.height / tileSize));
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      ctx.fillStyle = TERRAIN_COLORS[terrainAt(map, x, y)];
      ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
    }
  }
}
