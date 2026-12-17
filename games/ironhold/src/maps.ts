import { parseTileMap, type TileMap, type UnitPlacement } from '@bt-games/rts-sim';
import threeLakesData from '../content/maps/three-lakes.json';

export interface GameMap {
  readonly tiles: TileMap;
  readonly units: readonly UnitPlacement[];
}

export const threeLakes: GameMap = {
  tiles: parseTileMap(threeLakesData),
  units: threeLakesData.units,
};
