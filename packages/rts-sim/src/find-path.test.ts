import { describe, expect, it } from 'vitest';
import { findPath, spreadGoals } from './find-path';
import { parseTileMap, type TileMap } from './tile-map';

function createMap(...rows: string[]): TileMap {
  return parseTileMap({ legend: { '.': 'grass', '~': 'water' }, rows });
}

describe('findPath', () => {
  it('walks straight across open ground', () => {
    expect(findPath(createMap('....'), 0, 3)).toEqual([1, 2, 3]);
  });

  it('walks diagonally', () => {
    expect(findPath(createMap('...', '...', '...'), 0, 8)).toEqual([4, 8]);
  });

  it('goes around an obstacle without cutting its corners', () => {
    const map = createMap('.~.', '.~.', '...');
    expect(findPath(map, 0, 2)).toEqual([3, 6, 7, 8, 5, 2]);
  });

  it('is empty when the unit is already there', () => {
    expect(findPath(createMap('...'), 1, 1)).toEqual([]);
  });

  it('ends as close as it can to a goal that cannot be reached', () => {
    expect(findPath(createMap('...~.'), 0, 4)).toEqual([1, 2]);
    expect(findPath(createMap('.~.'), 0, 2)).toEqual([]);
  });

  it('does not squeeze between two blocked tiles that touch at a corner', () => {
    expect(findPath(createMap('.~', '~.'), 0, 3)).toEqual([]);
  });
});

describe('spreadGoals', () => {
  it('gives each unit a tile of its own, starting at the target', () => {
    const goals = spreadGoals(createMap('...', '...', '...'), 4, 5);
    expect(goals[0]).toBe(4);
    expect(new Set(goals).size).toBe(5);
  });

  it('starts at the nearest walkable tile when the target is blocked', () => {
    expect(spreadGoals(createMap('.~~~', '.~~~'), 2, 2)).toEqual([0, 4]);
  });

  it('keeps the group on one side of the water', () => {
    expect(spreadGoals(createMap('..~..'), 1, 4)).toEqual([1, 0]);
  });

  it('finds nothing on a map without walkable tiles', () => {
    expect(spreadGoals(createMap('~~'), 0, 1)).toEqual([]);
  });
});
