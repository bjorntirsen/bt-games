import { describe, expect, it } from 'vitest';
import { selectUnits, type UnitView } from './selection';
import type { Point } from './camera';

const units: UnitView[] = [
  { id: 1, x: 2.5, y: 2.5 },
  { id: 2, x: 4.5, y: 2.5 },
  { id: 3, x: 4.5, y: 6.5 },
];

function select(from: Point, to: Point, among = units): number[] {
  return [...selectUnits(among, { from, to })];
}

describe('selectUnits with a click', () => {
  it('selects the unit under the pointer', () => {
    expect(select({ x: 2.7, y: 2.4 }, { x: 2.7, y: 2.4 })).toEqual([1]);
  });

  it('accepts a slight movement of the mouse', () => {
    expect(select({ x: 2.5, y: 2.5 }, { x: 2.6, y: 2.4 })).toEqual([1]);
  });

  it('selects nothing on empty ground', () => {
    expect(select({ x: 3.5, y: 2.5 }, { x: 3.5, y: 2.5 })).toEqual([]);
  });

  it('selects only the closest of two overlapping units', () => {
    const overlapping = [
      { id: 1, x: 2.5, y: 2.5 },
      { id: 2, x: 2.8, y: 2.5 },
    ];
    expect(select({ x: 2.6, y: 2.5 }, { x: 2.6, y: 2.5 }, overlapping)).toEqual([1]);
    expect(select({ x: 2.7, y: 2.5 }, { x: 2.7, y: 2.5 }, overlapping)).toEqual([2]);
  });
});

describe('selectUnits with a box', () => {
  it('selects every unit in the box', () => {
    expect(select({ x: 2, y: 2 }, { x: 5, y: 3 })).toEqual([1, 2]);
  });

  it('works in any drag direction', () => {
    expect(select({ x: 5, y: 7 }, { x: 4, y: 2 })).toEqual([2, 3]);
  });

  it('selects a unit that the box only touches', () => {
    expect(select({ x: 0, y: 0 }, { x: 2.2, y: 3 })).toEqual([1]);
  });

  it('leaves out a unit whose corner is near but outside the box', () => {
    expect(select({ x: 0, y: 0 }, { x: 2.15, y: 2.15 })).toEqual([]);
  });
});
