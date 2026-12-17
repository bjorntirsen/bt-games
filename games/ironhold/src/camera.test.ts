import { describe, expect, it } from 'vitest';
import { clampCamera, scrollDirection, type Point } from './camera';

describe('scrollDirection', () => {
  const viewport = { width: 800, height: 600 };
  const noKeys = new Set<string>();

  it.each<[string, string[], Point]>([
    ['one arrow key', ['ArrowLeft'], { x: -1, y: 0 }],
    ['two arrow keys', ['ArrowRight', 'ArrowDown'], { x: 1, y: 1 }],
    ['opposite arrow keys', ['ArrowUp', 'ArrowDown'], { x: 0, y: 0 }],
  ])('follows %s', (_name, keys, expected) => {
    expect(scrollDirection(new Set(keys), null, viewport)).toEqual(expected);
  });

  it.each<[string, Point, Point]>([
    ['the top-left corner', { x: 0, y: 0 }, { x: -1, y: -1 }],
    ['the bottom-right corner', { x: 799, y: 599 }, { x: 1, y: 1 }],
    ['just inside the left edge area', { x: 15, y: 300 }, { x: -1, y: 0 }],
    ['just outside the left edge area', { x: 16, y: 300 }, { x: 0, y: 0 }],
    ['just inside the right edge area', { x: 784, y: 300 }, { x: 1, y: 0 }],
    ['just outside the right edge area', { x: 783, y: 300 }, { x: 0, y: 0 }],
  ])('handles the pointer at %s', (_name, pointer, expected) => {
    expect(scrollDirection(noKeys, pointer, viewport)).toEqual(expected);
  });

  it('does not double up when a key and an edge agree', () => {
    const direction = scrollDirection(new Set(['ArrowLeft']), { x: 0, y: 300 }, viewport);
    expect(direction).toEqual({ x: -1, y: 0 });
  });

  it('stays still without input', () => {
    expect(scrollDirection(noKeys, null, viewport)).toEqual({ x: 0, y: 0 });
  });
});

describe('clampCamera', () => {
  const map = { width: 64, height: 48 };
  const view = { width: 20, height: 10.5 };

  it('leaves a position inside the map alone', () => {
    expect(clampCamera({ x: 12.5, y: 7 }, map, view)).toEqual({ x: 12.5, y: 7 });
  });

  it('stops at the top-left corner', () => {
    expect(clampCamera({ x: -3, y: -1 }, map, view)).toEqual({ x: 0, y: 0 });
  });

  it('stops at the bottom-right corner', () => {
    expect(clampCamera({ x: 100, y: 100 }, map, view)).toEqual({ x: 44, y: 37.5 });
  });

  it('centers a map that is smaller than the view', () => {
    expect(clampCamera({ x: 5, y: 5 }, map, { width: 80, height: 10 })).toEqual({ x: -8, y: 5 });
  });
});
