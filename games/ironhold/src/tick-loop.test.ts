import type { GameState } from '@bt-games/rts-sim';
import { describe, expect, it } from 'vitest';
import { advanceLoop, startLoop, unitViews } from './tick-loop';

const start: GameState = {
  tick: 0,
  units: [{ id: 1, type: 'worker', x: 256, y: 512, path: [] }],
};

/** Moves every unit one tile to the right per tick. */
function moveRight(state: GameState): GameState {
  return {
    tick: state.tick + 1,
    units: state.units.map((unit) => ({ ...unit, x: unit.x + 256 })),
  };
}

describe('advanceLoop', () => {
  it('waits until a whole tick has passed', () => {
    const loop = advanceLoop(startLoop(start), 0.03, moveRight);
    expect(loop.current.tick).toBe(0);
    expect(advanceLoop(loop, 0.03, moveRight).current.tick).toBe(1);
  });

  it('runs several ticks after a slow frame', () => {
    const loop = advanceLoop(startLoop(start), 0.12, moveRight);
    expect([loop.previous.tick, loop.current.tick]).toEqual([1, 2]);
    expect(loop.leftover).toBeCloseTo(0.02);
  });

  it.each([30, 60, 144])('keeps 20 ticks per second at %i frames per second', (frameRate) => {
    let loop = startLoop(start);
    for (let frame = 0; frame < frameRate * 10; frame++) {
      loop = advanceLoop(loop, 1 / frameRate, moveRight);
    }
    // Rounding may leave the last tick just short of done.
    expect(loop.current.tick + loop.leftover * 20).toBeCloseTo(200);
  });
});

describe('unitViews', () => {
  it('shows units in tiles', () => {
    expect(unitViews(startLoop(start))).toEqual([{ id: 1, x: 1, y: 2 }]);
  });

  it('shows units between their two latest positions', () => {
    const loop = { previous: start, current: moveRight(start), leftover: 0.0125 };
    expect(unitViews(loop)).toEqual([{ id: 1, x: 1.25, y: 2 }]);
  });

  it('shows a new unit where it is', () => {
    const loop = { previous: { tick: 0, units: [] }, current: start, leftover: 0.02 };
    expect(unitViews(loop)).toEqual([{ id: 1, x: 1, y: 2 }]);
  });
});
