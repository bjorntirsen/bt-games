import { describe, expect, it } from 'vitest';
import { gridLineOffsets } from './grid';

describe('gridLineOffsets', () => {
  it('covers a partial tile at the end', () => {
    expect(gridLineOffsets(100, 32)).toEqual([0, 32, 64, 96]);
  });

  it('leaves out a line that would fall just outside', () => {
    expect(gridLineOffsets(64, 32)).toEqual([0, 32]);
  });

  it('returns nothing for an empty canvas', () => {
    expect(gridLineOffsets(0, 32)).toEqual([]);
  });

  it('rejects a tile size that would never advance', () => {
    expect(() => gridLineOffsets(100, 0)).toThrow(RangeError);
  });
});
