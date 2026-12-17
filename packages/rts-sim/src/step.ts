import type { GameState } from './state';

export const TICKS_PER_SECOND = 20;

/** Simulates one tick and returns the new state. The old one is left as it was. */
export function step(state: GameState): GameState {
  return { ...state, tick: state.tick + 1 };
}
