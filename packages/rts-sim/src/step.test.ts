import { describe, expect, it } from 'vitest';
import { hashState } from './hash-state';
import { createState } from './state';
import { step } from './step';
import { parseTileMap } from './tile-map';

const map = parseTileMap({ legend: { '.': 'grass' }, rows: ['...'] });
const start = createState(map, [{ type: 'worker', x: 1, y: 0 }]);

describe('step', () => {
  it('counts the tick and leaves the old state alone', () => {
    expect(step(start).tick).toBe(1);
    expect(start.tick).toBe(0);
  });

  it('gives the same hash every time', () => {
    expect(hashState(step(step(start)))).toBe(hashState(step(step(start))));
  });
});
