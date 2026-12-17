import { findPath, spreadGoals } from './find-path';
import { tileCenter, TILE_UNITS, type GameState, type Unit } from './state';
import type { TileMap } from './tile-map';

export const TICKS_PER_SECOND = 20;

export interface UnitType {
  /** Sub-units per tick. A whole number. */
  readonly speed: number;
}

/** What the simulation needs to know but never changes. */
export interface World {
  readonly map: TileMap;
  readonly unitTypes: Readonly<Record<string, UnitType>>;
}

/** Sends units to a tile. */
export interface MoveCommand {
  readonly type: 'move';
  /** The command applies in the step that starts from this tick. */
  readonly tick: number;
  readonly unitIds: readonly number[];
  /** Target tile. A target outside the map counts as the nearest tile inside it. */
  readonly x: number;
  readonly y: number;
}

export type Command = MoveCommand;

/** Simulates one tick and returns the new state. The old one is left as it was. */
export function step(world: World, state: GameState, commands: readonly Command[]): GameState {
  let { units } = state;
  for (const command of commands) {
    if (command.tick !== state.tick) {
      throw new Error(`Command for tick ${command.tick} cannot apply on tick ${state.tick}`);
    }
    units = applyMove(world.map, units, command);
  }
  return { tick: state.tick + 1, units: units.map((unit) => moveUnit(world, unit)) };
}

function applyMove(map: TileMap, units: readonly Unit[], command: MoveCommand): readonly Unit[] {
  const x = clampTile(command.x, map.width);
  const y = clampTile(command.y, map.height);
  const ids = new Set(command.unitIds);
  const goals = spreadGoals(map, y * map.width + x, ids.size);
  let moved = 0;
  return units.map((unit) => {
    if (!ids.has(unit.id)) {
      return unit;
    }
    // Units share a goal only if there are not enough tiles to go around.
    const goal = goals[moved % goals.length];
    moved += 1;
    if (goal === undefined) {
      return unit;
    }
    const start = toTile(unit.y) * map.width + toTile(unit.x);
    const path = findPath(map, start, goal);
    // With nowhere to go, a unit that is between two tiles still has to stop on one.
    return { ...unit, path: path.length > 0 ? path : [start] };
  });
}

/** Moves a unit along its path by as far as it gets in one tick. */
function moveUnit({ map, unitTypes }: World, unit: Unit): Unit {
  if (unit.path.length === 0) {
    return unit;
  }
  const unitType = unitTypes[unit.type];
  if (!unitType) {
    throw new Error(`Unknown unit type: ${unit.type}`);
  }

  let { x, y } = unit;
  let range = unitType.speed;
  let reached = 0;
  for (const tile of unit.path) {
    const dx = tileCenter(tile % map.width) - x;
    const dy = tileCenter(Math.floor(tile / map.width)) - y;
    // JavaScript rounds square roots and divisions the same way everywhere, and the results are
    // rounded to whole numbers before they end up in the state.
    const distance = Math.ceil(Math.sqrt(dx * dx + dy * dy));
    if (distance > range) {
      x += Math.round((dx * range) / distance);
      y += Math.round((dy * range) / distance);
      break;
    }
    x += dx;
    y += dy;
    range -= distance;
    reached += 1;
  }
  return { ...unit, x, y, path: unit.path.slice(reached) };
}

function toTile(position: number): number {
  return Math.floor(position / TILE_UNITS);
}

function clampTile(tile: number, length: number): number {
  return Math.min(Math.max(tile, 0), length - 1);
}
