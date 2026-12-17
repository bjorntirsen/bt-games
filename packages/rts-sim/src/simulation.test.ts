// Tests on random maps and commands. The randomness is seeded, so a failure can be repeated.
import { describe, expect, it } from 'vitest';
import { findPath } from './find-path';
import { hashState } from './hash-state';
import { createState, TILE_UNITS, type GameState } from './state';
import { step, type Command, type World } from './step';
import { isWalkable, type TileMap } from './tile-map';

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const SIZE = 16;
const TICKS = 400;

/** Returns a function that gives random whole numbers from 0 up to, but not including, `max`. */
function createRandom(seed: number): (max: number) => number {
  let value = seed;
  return (max) => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return Math.floor((value / 2 ** 32) * max);
  };
}

function createRandomMap(random: (max: number) => number): TileMap {
  const tiles = Array.from({ length: SIZE * SIZE }, () => (random(4) === 0 ? 'water' : 'grass'));
  return { width: SIZE, height: SIZE, tiles };
}

/** Cost of a single step, or Infinity if a unit may not take it. */
function stepCost(map: TileMap, from: number, to: number): number {
  const [x, y] = [from % SIZE, Math.floor(from / SIZE)];
  const [toX, toY] = [to % SIZE, Math.floor(to / SIZE)];
  const isNeighbor = from !== to && Math.abs(toX - x) <= 1 && Math.abs(toY - y) <= 1;
  const isClear =
    isWalkable(map, toX, toY) && isWalkable(map, toX, y) && isWalkable(map, x, toY);
  if (!isNeighbor || !isClear) {
    return Infinity;
  }
  return toX !== x && toY !== y ? 14 : 10;
}

/** Cost of the cheapest way to every tile, found by trying every step until nothing improves. */
function cheapestCosts(map: TileMap, start: number): number[] {
  const costs = map.tiles.map((_, tile) => (tile === start ? 0 : Infinity));
  for (let improved = true; improved; ) {
    improved = false;
    for (const [from, cost] of costs.entries()) {
      for (const offset of [-SIZE - 1, -SIZE, -SIZE + 1, -1, 1, SIZE - 1, SIZE, SIZE + 1]) {
        const to = from + offset;
        const newCost = cost + stepCost(map, from, to);
        if (newCost < (costs[to] ?? -Infinity)) {
          costs[to] = newCost;
          improved = true;
        }
      }
    }
  }
  return costs;
}

describe.each(SEEDS)('pathfinding on random map %i', (seed) => {
  const random = createRandom(seed);
  const map = createRandomMap(random);
  const walkable = [...map.tiles.keys()].filter((tile) => map.tiles[tile] === 'grass');
  const start = walkable[random(walkable.length)] ?? 0;
  const costs = cheapestCosts(map, start);

  it('finds the cheapest path to every tile that can be reached', () => {
    for (const [goal, cheapest] of costs.entries()) {
      if (cheapest === Infinity) {
        continue;
      }
      let cost = 0;
      let from = start;
      for (const tile of findPath(map, start, goal)) {
        cost += stepCost(map, from, tile);
        from = tile;
      }
      expect([from, cost]).toEqual([goal, cheapest]);
    }
  });

  it('ends on a tile that can be reached when the goal cannot', () => {
    for (const [goal, cheapest] of costs.entries()) {
      if (cheapest === Infinity) {
        const end = findPath(map, start, goal).at(-1) ?? start;
        expect(costs[end]).toBeLessThan(Infinity);
      }
    }
  });
});

describe.each(SEEDS)('simulation with random commands %i', (seed) => {
  const random = createRandom(seed);
  const world: World = {
    map: createRandomMap(random),
    unitTypes: { slow: { speed: 7 }, fast: { speed: 90 } },
  };
  const placements = [...world.map.tiles.keys()]
    .filter((tile) => world.map.tiles[tile] === 'grass' && random(12) === 0)
    .map((tile) => ({
      type: random(2) === 0 ? 'slow' : 'fast',
      x: tile % SIZE,
      y: Math.floor(tile / SIZE),
    }));
  const start = createState(world.map, placements);
  const commands = Array.from({ length: TICKS }, (_, tick): Command[] =>
    // Often enough to interrupt units in the middle of a step.
    random(10) > 0
      ? []
      : [
          {
            type: 'move',
            tick,
            unitIds: start.units.map((unit) => unit.id).filter(() => random(2) === 0),
            x: random(SIZE),
            y: random(SIZE),
          },
        ],
  );

  /** Runs to the last tick, and returns the state after every tick. */
  function run(from: GameState): GameState[] {
    const states: GameState[] = [];
    let state = from;
    for (const tickCommands of commands.slice(from.tick)) {
      state = step(world, state, tickCommands);
      states.push(state);
    }
    return states;
  }

  const states = run(start);

  it('gives the same hash on every tick for the same commands', () => {
    expect(run(start).map(hashState)).toEqual(states.map(hashState));
  });

  it('continues the same way from a state that was turned into JSON and back', () => {
    const middle = states[TICKS / 2 - 1];
    const restored = JSON.parse(JSON.stringify(middle)) as GameState;
    expect(run(restored).map(hashState)).toEqual(states.slice(TICKS / 2).map(hashState));
  });

  it('gives another hash when a command is left out', () => {
    const last = commands.findLastIndex((tickCommands) => tickCommands.length > 0);
    let state = states[last - 1] ?? start;
    state = step(world, state, []);
    expect(hashState(state)).not.toBe(hashState(states[last] ?? start));
  });

  it('keeps every unit at a whole position on walkable ground', () => {
    const misplaced = states.flatMap((state) =>
      state.units.filter(
        ({ x, y }) =>
          !Number.isInteger(x) ||
          !Number.isInteger(y) ||
          !isWalkable(world.map, Math.floor(x / TILE_UNITS), Math.floor(y / TILE_UNITS)),
      ),
    );
    expect(misplaced).toEqual([]);
  });
});
