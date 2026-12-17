import { createState } from '@bt-games/rts-sim';
import { expect, it } from 'vitest';
import { threeLakes } from './maps';

it('ships a Three Lakes map that parses and uses every terrain', () => {
  const { width, height, tiles } = threeLakes.tiles;
  expect([width, height]).toEqual([64, 48]);
  expect(new Set(tiles)).toEqual(new Set(['grass', 'water', 'trees', 'gold-mine']));
});

it('places the Three Lakes units on walkable tiles', () => {
  expect(createState(threeLakes.tiles, threeLakes.units).units).toHaveLength(4);
});
