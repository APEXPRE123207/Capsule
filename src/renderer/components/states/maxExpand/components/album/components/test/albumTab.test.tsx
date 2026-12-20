



import { describe, expect, it, vi } from 'vitest';
import { render, nodes, value, trigger, text } from '../../../../test/componentHarness';
import { AlbumTab as Component } from '../AlbumTab';
import { AlbumHeader } from '../AlbumHeader';
import { AlbumOverview } from '../AlbumOverview';
import { AlbumViewer } from '../AlbumViewer';
const items = vi.hoisted(() => ({ items: [], loaded: true, statusMessage: '', releaseFullImage: vi.fn() }));
const viewer = vi.hoisted(() => ({ activeId: null as string | null, setActiveId: vi.fn() }));
const drag = vi.hoisted(() => ({ dragOverPage: false, handleDrop: vi.fn() }));
vi.mock('../../hooks/useAlbumItems', () => ({ useAlbumItems: () => items }));
vi.mock('../../hooks/useAlbumViewer', () => ({ useAlbumViewer: () => viewer }));
vi.mock('../../hooks/useAlbumGridConfig', () => ({ useAlbumGridConfig: () => ({ filteredItems: [], groupedItems: [] }) }));
vi.mock('../../hooks/useAlbumViewerActions', () => ({ useAlbumViewerActions: () => ({}) }));
vi.mock('../../hooks/useAlbumSelection', () => ({ useAlbumSelection: () => ({}) }));
vi.mock('../../hooks/useAlbumDrag', () => ({ useAlbumDrag: () => drag }));
describe('AlbumTab', () => {
  it('switches overview and viewer and forwards drag/drop and return callbacks', () => {
    const tree = render(Component);
    expect(nodes(tree, AlbumOverview)).toHaveLength(1);
    expect(value(tree, AlbumHeader, 'totalCount')).toBe(0);
    expect(nodes(tree, '.album-status')).toHaveLength(0);
    viewer.activeId = 'a'; items.statusMessage = 'Added'; drag.dragOverPage = true;
    const active = render(Component);
    expect(nodes(active, AlbumViewer)).toHaveLength(1);
    expect(nodes(active, '.album-drop-mask')).toHaveLength(1);
    expect(text(active)).toContain('Added');
    trigger(active, AlbumViewer, 'onBack');
    expect(viewer.setActiveId).toHaveBeenCalledWith(null);
    trigger(active, '.album-tab', 'onDrop', { files: [] });
    expect(drag.handleDrop).toHaveBeenCalledWith({ files: [] });
  });
});
