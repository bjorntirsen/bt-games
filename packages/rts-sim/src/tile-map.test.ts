import { describe, expect, it } from 'vitest';
import { isWalkable, parseTileMap, terrainAt } from './tile-map';

const legend = { '.': 'grass', '~': 'water', T: 'trees', G: 'gold-mine' };

describe('parseTileMap', () => {
  it('reads tiles row by row', () => {
    expect(parseTileMap({ legend, rows: ['.~T', 'G..'] })).toEqual({
      width: 3,
      height: 2,
      tiles: ['grass', 'water', 'trees', 'gold-mine', 'grass', 'grass'],
    });
  });

  it.each([
    ['a map that is not an object', null, 'Map must be an object'],
    ['a missing legend', { rows: ['.'] }, 'legend must be an object'],
    ['a long legend key', { legend: { ab: 'grass' }, rows: ['.'] }, 'single character'],
    ['an unknown terrain', { legend: { '.': 'lava' }, rows: ['.'] }, 'unknown terrain: lava'],
    ['missing rows', { legend }, 'non-empty array'],
    ['no rows', { legend, rows: [] }, 'non-empty array'],
    ['an empty row', { legend, rows: [''] }, 'row 0 must be a non-empty string'],
    ['a row that is not a string', { legend, rows: ['.', 1] }, 'row 1 must be a non-empty string'],
    ['rows of different widths', { legend, rows: ['...', '..'] }, 'row 1 has 2 tiles, expected 3'],
    ['a symbol outside the legend', { legend, rows: ['..', '.?'] }, 'tile (1, 1) uses "?"'],
  ])('rejects %s', (_name, data, message) => {
    expect(() => parseTileMap(data)).toThrow(message);
  });
});

describe('isWalkable', () => {
  const map = parseTileMap({ legend, rows: ['.~T', 'G..'] });

  it('allows grass only', () => {
    expect([0, 1, 2].map((x) => isWalkable(map, x, 0))).toEqual([true, false, false]);
    expect([0, 1, 2].map((x) => isWalkable(map, x, 1))).toEqual([false, true, true]);
  });

  it.each([
    [-1, 1],
    [3, 0],
    [0, -1],
    [1, 2],
  ])('does not allow (%i, %i), which is outside the map', (x, y) => {
    expect(isWalkable(map, x, y)).toBe(false);
  });
});

describe('terrainAt', () => {
  const map = parseTileMap({ legend, rows: ['.~T', 'G..'] });

  it('finds a tile by column and row', () => {
    expect(terrainAt(map, 2, 0)).toBe('trees');
    expect(terrainAt(map, 0, 1)).toBe('gold-mine');
  });

  it.each([
    [-1, 1],
    [3, 0],
    [0, -1],
    [0, 2],
  ])('rejects (%i, %i), which is outside the map', (x, y) => {
    expect(() => terrainAt(map, x, y)).toThrow(RangeError);
  });
});
