import { describe, expect, it } from 'vitest';
import { hashState } from './hash-state';
import { createState, type GameState } from './state';
import { step, type Command, type World } from './step';
import { parseTileMap } from './tile-map';

const world: World = {
  map: parseTileMap({ legend: { '.': 'grass', '~': 'water' }, rows: ['.....', '.~~~.', '.....'] }),
  unitTypes: { worker: { speed: 64 } },
};
const start = createState(world.map, [
  { type: 'worker', x: 0, y: 0 },
  { type: 'worker', x: 0, y: 2 },
]);

function move(tick: number, unitIds: number[], x: number, y: number): Command {
  return { type: 'move', tick, unitIds, x, y };
}

/** Applies the commands and then runs until `ticks` ticks have passed. */
function run(state: GameState, commands: Command[], ticks: number): GameState {
  let current = step(world, state, commands);
  for (let i = 1; i < ticks; i++) {
    current = step(world, current, []);
  }
  return current;
}

describe('step', () => {
  it('counts the tick and leaves the old state alone', () => {
    const before = hashState(start);
    expect(step(world, start, [move(0, [1], 4, 0)]).tick).toBe(1);
    expect(hashState(start)).toBe(before);
  });

  it('moves a unit at its speed', () => {
    expect(step(world, start, [move(0, [1], 4, 0)]).units[0]).toMatchObject({ x: 192, y: 128 });
  });

  it('stops at the center of the target tile', () => {
    expect(run(start, [move(0, [1], 2, 0)], 8).units[0]).toMatchObject({ x: 640, y: 128, path: [] });
  });

  it('carries leftover range past a tile center', () => {
    const fast: World = { ...world, unitTypes: { worker: { speed: 300 } } };
    const { units } = step(fast, start, [move(0, [1], 4, 0)]);
    expect(units[0]).toMatchObject({ x: 428, y: 128, path: [2, 3, 4] });
  });

  it('does not move faster diagonally', () => {
    const open: World = {
      ...world,
      map: parseTileMap({ legend: { '.': 'grass' }, rows: ['..', '..'] }),
    };
    const state = createState(open.map, [{ type: 'worker', x: 0, y: 0 }]);
    const unit = step(open, state, [move(0, [1], 1, 1)]).units[0];
    expect(unit).toMatchObject({ x: 173, y: 173 });
  });

  it('leaves other units where they are', () => {
    expect(run(start, [move(0, [1], 4, 0)], 3).units[1]).toEqual(start.units[1]);
  });

  it('sends a group to separate tiles', () => {
    const { units } = run(start, [move(0, [1, 2], 4, 0)], 60);
    expect(units.map((unit) => unit.path)).toEqual([[], []]);
    expect(units[0]).toMatchObject({ x: 1152, y: 128 });
    expect(units[1]).not.toMatchObject({ x: 1152, y: 128 });
  });

  it('takes a new target halfway to the old one', () => {
    const halfway = run(start, [move(0, [1], 4, 0)], 10);
    expect(run(halfway, [move(10, [1], 0, 0)], 20).units[0]).toMatchObject({ x: 128, y: 128 });
  });

  it('stops on a tile when told to stay in the one it is leaving', () => {
    const leaving = run(start, [move(0, [1], 4, 0)], 1);
    expect(run(leaving, [move(1, [1], 0, 0)], 2).units[0]).toMatchObject({ x: 128, y: 128 });
  });

  it('treats a target outside the map as the nearest tile inside it', () => {
    expect(run(start, [move(0, [1], 99, -5)], 30).units[0]).toMatchObject({ x: 1152, y: 128 });
  });

  it('ignores units that do not exist', () => {
    expect(step(world, start, [move(0, [99], 4, 0)]).units).toEqual(start.units);
  });

  it('gives the same hash whatever order the units are listed in', () => {
    const hash = hashState(run(start, [move(0, [1, 2], 4, 0)], 15));
    expect(hashState(run(start, [move(0, [2, 1], 4, 0)], 15))).toBe(hash);
  });

  it('rejects a command for another tick', () => {
    expect(() => step(world, start, [move(3, [1], 4, 0)])).toThrow('Command for tick 3');
  });

  it('rejects a moving unit of an unknown type', () => {
    expect(() => step({ ...world, unitTypes: {} }, start, [move(0, [1], 4, 0)])).toThrow(
      'Unknown unit type: worker',
    );
  });
});
