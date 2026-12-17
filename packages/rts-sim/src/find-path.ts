import { isWalkable, type TileMap } from './tile-map';

// Step costs in whole numbers, with 14/10 standing in for the square root of 2.
const STRAIGHT_COST = 10;
const DIAGONAL_COST = 14;

const DIRECTIONS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
  [1, -1],
  [1, 1],
  [-1, 1],
  [-1, -1],
] as const;

/**
 * Finds a shortest path between two tiles with A*. Tiles are given as indexes into `map.tiles`.
 *
 * The path leaves out the start and ends on the goal. If the goal cannot be reached, it ends on
 * the reachable tile closest to the goal instead, so it is empty if that is the start.
 */
export function findPath(map: TileMap, start: number, goal: number): number[] {
  const costs = new Map([[start, 0]]);
  const cameFrom = new Map<number, number>();
  const done = new Set<number>();
  const open: OpenTile[] = [];
  push(open, { tile: start, estimate: distance(map, start, goal) });

  let closest = start;
  let closestDistance = distance(map, start, goal);
  for (let next = pop(open); next; next = pop(open)) {
    const { tile } = next;
    if (done.has(tile)) {
      continue; // A cheaper way here was found after this entry was added.
    }
    done.add(tile);

    const remaining = distance(map, tile, goal);
    if (remaining < closestDistance) {
      closest = tile;
      closestDistance = remaining;
    }
    if (tile === goal) {
      break;
    }

    const cost = costs.get(tile) ?? 0;
    for (const neighbor of walkableNeighbors(map, tile)) {
      const newCost = cost + distance(map, tile, neighbor);
      if (newCost < (costs.get(neighbor) ?? Infinity)) {
        costs.set(neighbor, newCost);
        cameFrom.set(neighbor, tile);
        push(open, { tile: neighbor, estimate: newCost + distance(map, neighbor, goal) });
      }
    }
  }

  const path: number[] = [];
  for (let tile: number | undefined = closest; tile !== undefined && tile !== start; ) {
    path.push(tile);
    tile = cameFrom.get(tile);
  }
  return path.reverse();
}

/**
 * Picks a tile of its own for each unit in a group that is sent to one tile: the walkable tile
 * nearest to the target, and then the ones around it. Returns fewer tiles if they run out.
 */
export function spreadGoals(map: TileMap, target: number, count: number): number[] {
  const nearest = search(target, (tile) => neighbors(map, tile), (tile) => {
    return isWalkable(map, tile % map.width, Math.floor(tile / map.width));
  }, 1);
  return nearest.flatMap((tile) =>
    search(tile, (from) => walkableNeighbors(map, from), () => true, count),
  );
}

/** Breadth-first search for up to `count` tiles that match. */
function search(
  start: number,
  getNeighbors: (tile: number) => number[],
  matches: (tile: number) => boolean,
  count: number,
): number[] {
  const found: number[] = [];
  // A set keeps its insertion order, and the loop also visits tiles that are added during it.
  const seen = new Set([start]);
  for (const tile of seen) {
    if (found.length >= count) {
      break;
    }
    if (matches(tile)) {
      found.push(tile);
    }
    for (const neighbor of getNeighbors(tile)) {
      seen.add(neighbor);
    }
  }
  return found;
}

function neighbors(map: TileMap, tile: number): number[] {
  const x = tile % map.width;
  const y = Math.floor(tile / map.width);
  return DIRECTIONS.map(([dx, dy]) => [x + dx, y + dy] as const)
    .filter(([nx, ny]) => nx >= 0 && nx < map.width && ny >= 0 && ny < map.height)
    .map(([nx, ny]) => ny * map.width + nx);
}

/** Tiles that a unit can step to. It may not cut the corner of a blocked tile. */
function walkableNeighbors(map: TileMap, tile: number): number[] {
  const x = tile % map.width;
  const y = Math.floor(tile / map.width);
  return DIRECTIONS.filter(
    ([dx, dy]) =>
      isWalkable(map, x + dx, y + dy) && isWalkable(map, x + dx, y) && isWalkable(map, x, y + dy),
  ).map(([dx, dy]) => (y + dy) * map.width + x + dx);
}

/** Cost of the shortest path between two tiles when nothing is in the way. */
function distance(map: TileMap, a: number, b: number): number {
  const dx = Math.abs((a % map.width) - (b % map.width));
  const dy = Math.abs(Math.floor(a / map.width) - Math.floor(b / map.width));
  return STRAIGHT_COST * Math.abs(dx - dy) + DIAGONAL_COST * Math.min(dx, dy);
}

interface OpenTile {
  readonly tile: number;
  /** Estimated cost of a whole path through this tile. */
  readonly estimate: number;
}

/** Ties are broken by tile, so that the order never depends on how the heap is laid out. */
function isBefore(a: OpenTile, b: OpenTile): boolean {
  return a.estimate < b.estimate || (a.estimate === b.estimate && a.tile < b.tile);
}

/** Adds an entry to a binary heap. */
function push(heap: OpenTile[], entry: OpenTile): void {
  let index = heap.length;
  while (index > 0) {
    const parentIndex = (index - 1) >> 1;
    const parent = heap[parentIndex];
    if (!parent || !isBefore(entry, parent)) {
      break;
    }
    heap[index] = parent;
    index = parentIndex;
  }
  heap[index] = entry;
}

/** Removes the first entry from a binary heap. */
function pop(heap: OpenTile[]): OpenTile | undefined {
  const first = heap[0];
  const last = heap.pop();
  if (!last || heap.length === 0) {
    return first;
  }
  let index = 0;
  for (;;) {
    let childIndex = 2 * index + 1;
    let child = heap[childIndex];
    const right = heap[childIndex + 1];
    if (child && right && isBefore(right, child)) {
      child = right;
      childIndex += 1;
    }
    if (!child || !isBefore(child, last)) {
      break;
    }
    heap[index] = child;
    index = childIndex;
  }
  heap[index] = last;
  return first;
}
