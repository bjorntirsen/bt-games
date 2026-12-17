import type { GameState } from './state';

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

/** Hashes all of the game state to an unsigned 32-bit number, so that two runs can be compared. */
export function hashState(state: GameState): number {
  let hash = mix(FNV_OFFSET, state.tick);
  hash = mix(hash, state.units.length);
  for (const unit of state.units) {
    hash = mix(hash, unit.id);
    hash = mixString(hash, unit.type);
    hash = mix(hash, unit.x);
    hash = mix(hash, unit.y);
    hash = mix(hash, unit.path.length);
    for (const tile of unit.path) {
      hash = mix(hash, tile);
    }
  }
  return hash >>> 0;
}

/** FNV-1a over the four bytes of a 32-bit integer. */
function mix(hash: number, value: number): number {
  for (let shift = 0; shift < 32; shift += 8) {
    hash = Math.imul(hash ^ ((value >>> shift) & 0xff), FNV_PRIME);
  }
  return hash;
}

function mixString(hash: number, value: string): number {
  hash = mix(hash, value.length);
  for (let i = 0; i < value.length; i++) {
    hash = mix(hash, value.charCodeAt(i));
  }
  return hash;
}
