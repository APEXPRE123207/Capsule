



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, resetHook, unmountHook } from '../../hooks/test/albumHookHarness';
import { byClass, invoke, text, elements } from '../../../../../test/tree';
import type { AlbumOverviewProps } from '../../types/albumTypes';
const {
  AlbumOverview
} = await import('../AlbumOverview');
let props: AlbumOverviewProps;
beforeEach(() => {
  resetHook();
  props = {
    totalCount: 1,
    filteredCount: 1,
    columns: 5,
    groupMode: 'folder',
    groupedItems: [{
      key: 'folder',
      title: 'Folder',
      items: []
    }],
    metaCache: {},
    selectedIds: new Set(),
    selectMode: false,
    onToggleSelection: vi.fn(),
    onOpen: vi.fn(),
    onRemove: vi.fn(),
    onMouseEnter: vi.fn(),
    onMouseLeave: vi.fn(),
    gridVideoRefs: {
      current: {}
    },
    onPickFiles: vi.fn()
  };
});
afterEach(unmountHook);
describe('album overview boundary content', () => {
  it('renders title fallback when subtitle is absent and stops parent wheel handling', () => {
    const tree = renderHook(AlbumOverview, props);
    expect(byClass(tree, 'album-group-title').props.title).toBe('Folder');
    expect(elements(tree).some((node) => node.props.className === 'album-group-subtitle')).toBe(false);
    const stopPropagation = vi.fn();
    invoke(byClass(tree, 'album-group-list'), 'onWheelCapture', {
      stopPropagation
    });
    expect(stopPropagation).toHaveBeenCalledOnce();
  });
  it('renders subtitle and both empty messages, forwarding the add action', () => {
    props.groupedItems = [{
      key: 'folder',
      title: 'Folder',
      subtitle: 'C:/folder',
      items: []
    }];
    expect(byClass(renderHook(AlbumOverview, props), 'album-group-subtitle').props.title).toBe('C:/folder');
    props.totalCount = 0;
    let tree = renderHook(AlbumOverview, props);
    expect(text(tree)).toContain('albumTab.empty.title');
    invoke(byClass(tree, 'album-primary-btn'), 'onClick');
    expect(props.onPickFiles).toHaveBeenCalledOnce();
    props.totalCount = 1;
    props.filteredCount = 0;
    tree = renderHook(AlbumOverview, props);
    expect(text(tree)).toContain('albumTab.empty.filteredTitle');
  });
});
