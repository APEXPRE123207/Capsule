



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushHookEffects, renderHook, resetHook, unmountHook } from '../../hooks/test/albumHookHarness';
import { find, invoke, elements } from '../../../../../test/tree';
const data = vi.hoisted(() => ({
  items: {
    items: [],
    loaded: true,
    statusMessage: '',
    releaseFullImage: vi.fn(),
    setVisibleItems: vi.fn(),
    setDurationScanEnabled: vi.fn()
  },
  viewer: {
    activeId: null as number | null,
    setActiveId: vi.fn()
  },
  drag: {
    dragOverPage: false
  }
}));
vi.mock('../../hooks/useAlbumItems', () => ({
  useAlbumItems: () => data.items
}));
vi.mock('../../hooks/useAlbumViewer', () => ({
  useAlbumViewer: () => data.viewer
}));
vi.mock('../../hooks/useAlbumGridConfig', () => ({
  useAlbumGridConfig: () => ({
    filteredItems: [],
    groupedItems: []
  })
}));
vi.mock('../../hooks/useAlbumViewerActions', () => ({
  useAlbumViewerActions: () => ({})
}));
vi.mock('../../hooks/useAlbumSelection', () => ({
  useAlbumSelection: () => ({})
}));
vi.mock('../../hooks/useAlbumDrag', () => ({
  useAlbumDrag: () => data.drag
}));
const {
  AlbumTab
} = await import('../AlbumTab');
const {
  AlbumViewer
} = await import('../AlbumViewer');
const {
  AlbumOverview
} = await import('../AlbumOverview');
beforeEach(() => {
  resetHook();
  data.viewer.activeId = null;
  data.viewer.setActiveId.mockReset();
  data.items.releaseFullImage.mockReset();
  data.items.statusMessage = '';
  data.drag.dragOverPage = false;
});
afterEach(unmountHook);
describe('album tab original image cleanup effect', () => {
  it('registers cleanup after real component render, cleans prior viewing state and closes via onBack', () => {
    renderHook(AlbumTab);
    flushHookEffects();
    expect(data.items.releaseFullImage).not.toHaveBeenCalled();
    data.viewer.activeId = 1;
    const active = renderHook(AlbumTab);
    flushHookEffects();
    expect(data.items.releaseFullImage).toHaveBeenCalledOnce();
    invoke(find(active, (node) => node.type === AlbumViewer), 'onBack');
    expect(data.viewer.setActiveId).toHaveBeenCalledWith(null);
    data.viewer.activeId = null;
    const tree = renderHook(AlbumTab);
    flushHookEffects();
    expect(data.items.releaseFullImage).toHaveBeenCalledTimes(2);
    expect(elements(tree).some((node) => node.type === AlbumOverview)).toBe(true);
    unmountHook();
    expect(data.items.releaseFullImage).toHaveBeenCalledTimes(3);
  });
});
