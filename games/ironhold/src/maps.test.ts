import { expect, it } from 'vitest';
import { threeLakes } from './maps';

it('ships a Three Lakes map that parses and uses every terrain', () => {
  expect([threeLakes.width, threeLakes.height]).toEqual([64, 48]);
  expect(new Set(threeLakes.tiles)).toEqual(new Set(['grass', 'water', 'trees', 'gold-mine']));
});
