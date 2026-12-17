const TERRAINS = ['grass', 'water', 'trees', 'gold-mine'] as const;

export type Terrain = (typeof TERRAINS)[number];

export interface TileMap {
  /** Size in tiles. */
  readonly width: number;
  readonly height: number;
  /** Row by row from the top-left corner: the tile at (x, y) is `tiles[y * width + x]`. */
  readonly tiles: readonly Terrain[];
}

/**
 * Turns parsed map JSON into a tile map, or throws an error that says what is wrong.
 *
 * `rows` holds one string per map row, and `legend` maps each character in them to a terrain.
 */
export function parseTileMap(data: unknown): TileMap {
  if (!isRecord(data)) {
    throw new Error('Map must be an object');
  }
  const legend = parseLegend(data['legend']);
  const rows = data['rows'];
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error('Map rows must be a non-empty array');
  }

  const tiles: Terrain[] = [];
  let width = 0;
  for (const [y, row] of rows.entries()) {
    if (typeof row !== 'string' || row.length === 0) {
      throw new Error(`Map row ${y} must be a non-empty string`);
    }
    if (y === 0) {
      width = row.length;
    } else if (row.length !== width) {
      throw new Error(`Map row ${y} has ${row.length} tiles, expected ${width}`);
    }
    for (let x = 0; x < width; x++) {
      const symbol = row.charAt(x);
      const terrain = legend.get(symbol);
      if (terrain === undefined) {
        throw new Error(`Map tile (${x}, ${y}) uses "${symbol}", which is not in the legend`);
      }
      tiles.push(terrain);
    }
  }
  return { width, height: rows.length, tiles };
}

export function terrainAt(map: TileMap, x: number, y: number): Terrain {
  // Check x on its own: an x past the edge would otherwise wrap into the next row.
  const terrain = x >= 0 && x < map.width ? map.tiles[y * map.width + x] : undefined;
  if (terrain === undefined) {
    throw new RangeError(`Tile (${x}, ${y}) is outside the ${map.width}x${map.height} map`);
  }
  return terrain;
}

/** Whether units can stand on a tile. Tiles outside the map are not walkable. */
export function isWalkable(map: TileMap, x: number, y: number): boolean {
  return x >= 0 && x < map.width && map.tiles[y * map.width + x] === 'grass';
}

function parseLegend(value: unknown): Map<string, Terrain> {
  if (!isRecord(value)) {
    throw new Error('Map legend must be an object');
  }
  const legend = new Map<string, Terrain>();
  for (const [symbol, terrain] of Object.entries(value)) {
    if (symbol.length !== 1) {
      throw new Error(`Map legend key "${symbol}" must be a single character`);
    }
    if (!isTerrain(terrain)) {
      throw new Error(`Map legend key "${symbol}" has an unknown terrain: ${String(terrain)}`);
    }
    legend.set(symbol, terrain);
  }
  return legend;
}

function isTerrain(value: unknown): value is Terrain {
  return TERRAINS.some((terrain) => terrain === value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
