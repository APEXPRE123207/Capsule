


import { expect, it } from 'vitest';
import { AlbumThumbnailCache } from '../albumThumbnailCache';
it('bounds small thumbnails by count and protects recently visible entries during eviction', () => {
  const cache = new AlbumThumbnailCache();
  const retained = new Set<number>();
  for (let id = 0; id < 300; id += 1) {
    retained.add(id);
    cache.put(id, 'small', new Set([0, id])).forEach((evicted) => retained.delete(evicted));
  }
  expect(retained.size).toBe(128);
  expect(retained.has(0)).toBe(true);
  expect(retained.has(299)).toBe(true);
  expect(retained.has(1)).toBe(false);
  cache.remove(0);
  expect(cache.put(300, 'small', new Set())).toEqual([]);
});
