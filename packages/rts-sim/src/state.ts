import { isWalkable, type TileMap } from './tile-map';

/** Sub-units per tile. All positions in game state are whole sub-units. */
export const TILE_UNITS = 256;

export interface Unit {
  readonly id: number;
  readonly type: string;
  /** Center of the unit, in sub-units. */
  readonly x: number;
  readonly y: number;
  /** Tiles left to walk to, as indexes into the map's tiles. Empty when standing still. */
  readonly path: readonly number[];
}

export interface GameState {
  /** Number of ticks simulated so far. */
  readonly tick: number;
  /** Sorted by ID, so that iteration order is stable. */
  readonly units: readonly Unit[];
}

/** Where a unit stands when the game starts, in tiles. */
export interface UnitPlacement {
  readonly type: string;
  readonly x: number;
  readonly y: number;
}

export function createState(map: TileMap, placements: readonly UnitPlacement[]): GameState {
  const units = placements.map(({ type, x, y }, index) => {
    if (!isWalkable(map, x, y)) {
      throw new Error(`Cannot place a ${type} on tile (${x}, ${y})`);
    }
    return { id: index + 1, type, x: tileCenter(x), y: tileCenter(y), path: [] };
  });
  return { tick: 0, units };
}

/** Center of a tile column or row, in sub-units. */
export function tileCenter(tile: number): number {
  return tile * TILE_UNITS + TILE_UNITS / 2;
}
