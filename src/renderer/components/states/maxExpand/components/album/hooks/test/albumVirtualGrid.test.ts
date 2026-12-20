


import { describe, expect, it } from 'vitest';
import { buildAlbumVirtualLayout, getAlbumVisibleGroups } from '../useAlbumVirtualGrid';
import type { AlbumItem } from '../../types/albumTypes';
const items: AlbumItem[] = Array.from({ length: 10000 }, (_, id) => ({ id, name: `${id}.jpg`, path: `${id}.jpg`, ext: 'jpg', addedAt: id, mediaType: 'image' }));
describe('album virtual grid', () => {
  it('mounts only the visible rows and two overscan rows at either edge', () => {
    const layout = buildAlbumVirtualLayout([{ key: 'all', title: 'all', items }], 5, 800, 'none');
    const first = getAlbumVisibleGroups(layout, 0, 600).flatMap((group) => group.items);
    expect(first.length).toBeLessThan(40);
    expect(first[0].id).toBe(0);
    const last = getAlbumVisibleGroups(layout, layout.totalHeight, 600).flatMap((group) => group.items);
    expect(last.length).toBeLessThan(40);
    expect(last.at(-1)?.id).toBe(9999);
    expect(getAlbumVisibleGroups(layout, 0, 0)).toEqual([]);
  });
  it('positions headers and row padding correctly across groups and column changes', () => {
    const groups = [{ key: 'a', title: 'a', subtitle: 'folder', items: items.slice(0, 5000) }, { key: 'b', title: 'b', items: items.slice(5000) }];
    [3, 5, 8].forEach((columns) => {
      const layout = buildAlbumVirtualLayout(groups, columns, 1024, 'folder');
      const boundary = layout.groups[1].top;
      const visible = getAlbumVisibleGroups(layout, boundary, 600);
      expect(visible.map((group) => group.group.key)).toContain('b');
      const b = visible.find((group) => group.group.key === 'b')!;
      expect(b.items[0].id).toBe(5000);
      expect(b.paddingTop).toBe(0);
      expect(b.paddingBottom).toBeGreaterThan(0);
      expect(visible.flatMap((group) => group.items).length).toBeLessThan(100);
    });
  });
});
