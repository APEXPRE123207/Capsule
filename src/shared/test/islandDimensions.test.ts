



import { describe, expect, expectTypeOf, it } from 'vitest';
import { ISLAND_HEIGHT, ISLAND_WIDTH } from '../islandDimensions';
describe('shared island dimensions', () => {
  it('keeps the main and renderer base geometry identical', () => {
    expect(ISLAND_WIDTH).toBe(260);
    expect(ISLAND_HEIGHT).toBe(42);
    expectTypeOf<typeof ISLAND_WIDTH>().toEqualTypeOf<260>();
    expectTypeOf<typeof ISLAND_HEIGHT>().toEqualTypeOf<42>();
  });
});
