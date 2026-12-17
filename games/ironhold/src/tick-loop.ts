import { TICKS_PER_SECOND, TILE_UNITS, type GameState } from '@bt-games/rts-sim';
import type { UnitView } from './selection';

const TICK_SECONDS = 1 / TICKS_PER_SECOND;

/** The two latest states, and the time that has passed since the last one, in seconds. */
export interface TickLoop {
  readonly previous: GameState;
  readonly current: GameState;
  readonly leftover: number;
}

export function startLoop(state: GameState): TickLoop {
  return { previous: state, current: state, leftover: 0 };
}

/** Runs the ticks that fit in the elapsed time and carries the rest over to the next call. */
export function advanceLoop(
  loop: TickLoop,
  seconds: number,
  runTick: (state: GameState) => GameState,
): TickLoop {
  let { previous, current, leftover } = loop;
  leftover += seconds;
  while (leftover >= TICK_SECONDS) {
    previous = current;
    current = runTick(current);
    leftover -= TICK_SECONDS;
  }
  return { previous, current, leftover };
}

/**
 * Where to show units: between their two latest positions, so that they move smoothly at any frame
 * rate. This shows the game up to one tick late.
 */
export function unitViews({ previous, current, leftover }: TickLoop): UnitView[] {
  const progress = leftover / TICK_SECONDS;
  const oldUnits = new Map(previous.units.map((unit) => [unit.id, unit]));
  return current.units.map((unit) => {
    const old = oldUnits.get(unit.id) ?? unit;
    return {
      id: unit.id,
      x: (old.x + (unit.x - old.x) * progress) / TILE_UNITS,
      y: (old.y + (unit.y - old.y) * progress) / TILE_UNITS,
    };
  });
}
