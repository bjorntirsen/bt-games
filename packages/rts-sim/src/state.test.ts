import { describe, expect, it } from 'vitest';
import { hashState } from './hash-state';
import { createState, type GameState, type Unit } from './state';
import { parseTileMap } from './tile-map';

const map = parseTileMap({ legend: { '.': 'grass', '~': 'water' }, rows: ['..~', '...'] });
const placements = [
  { type: 'worker', x: 0, y: 0 },
  { type: 'worker', x: 2, y: 1 },
];

describe('createState', () => {
  it('puts units at the center of their tiles, with IDs in order', () => {
    expect(createState(map, placements)).toEqual({
      tick: 0,
      units: [
        { id: 1, type: 'worker', x: 128, y: 128, path: [] },
        { id: 2, type: 'worker', x: 640, y: 384, path: [] },
      ],
    });
  });

  it.each([
    ['blocked terrain', 2, 0],
    ['a tile outside the map', 3, 0],
    ['half a tile', 0.5, 0],
  ])('refuses to place a unit on %s', (_name, x, y) => {
    expect(() => createState(map, [{ type: 'worker', x, y }])).toThrow('Cannot place a worker');
  });
});

describe('hashState', () => {
  const state = createState(map, placements);

  function withFirstUnit(change: Partial<Unit>): GameState {
    return {
      ...state,
      units: state.units.map((unit, index) => (index === 0 ? { ...unit, ...change } : unit)),
    };
  }

  it('is the same for equal states', () => {
    expect(hashState(createState(map, placements))).toBe(hashState(state));
  });

  it.each<[string, GameState]>([
    ['the tick', { ...state, tick: 1 }],
    ['the number of units', { ...state, units: state.units.slice(0, 1) }],
    ['a unit ID', withFirstUnit({ id: 9 })],
    ['a unit type', withFirstUnit({ type: 'walker' })],
    ['a unit x position', withFirstUnit({ x: 129 })],
    ['a unit y position', withFirstUnit({ y: 129 })],
    ['a unit path', withFirstUnit({ path: [1] })],
  ])('changes with %s', (_name, changed) => {
    expect(hashState(changed)).not.toBe(hashState(state));
  });
});
