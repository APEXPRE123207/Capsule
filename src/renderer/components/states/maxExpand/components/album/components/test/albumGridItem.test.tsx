



import { describe, expect, it, vi } from 'vitest';
import { render, nodes, value, trigger, text } from '../../../../test/componentHarness';
import { AlbumGridItem as Component } from '../AlbumGridItem';

describe('AlbumGridItem', () => {
  const item = { id: 'a', name: 'photo', mediaType: 'image' };
  const props = { item, selected: false, selectMode: false, onOpen: vi.fn(), onToggleSelection: vi.fn(), onRemove: vi.fn(), onMouseEnter: vi.fn(), onMouseLeave: vi.fn(), gridVideoRefs: { current: {} } };
  it('renders image loading, failure and ready thumbnails and routes selection', () => {
    expect(text(render(Component, props))).toContain('albumTab.thumb.loading');
    expect(text(render(Component, { ...props, meta: { loadFailed: true } }))).toContain('albumTab.thumb.failed');
    const tree = render(Component, { ...props, meta: { thumbnailUrl: 'thumb' } });
    expect(value(tree, 'img', 'src')).toBe('thumb');
    trigger(tree, '.album-thumb', 'onClick');
    expect(props.onOpen).toHaveBeenCalledWith(item);
    const selected = render(Component, { ...props, selectMode: true, selected: true });
    trigger(selected, '.album-thumb', 'onClick');
    trigger(selected, '.album-grid-remove', 'onClick');
    expect(props.onToggleSelection).toHaveBeenCalledWith('a');
    expect(props.onRemove).toHaveBeenCalledWith('a');
  });
  it('does not allocate an offscreen video source and retains its duration badge', () => {
    const tree = render(Component, { ...props, item: { ...item, mediaType: 'video' }, meta: { videoUrl: 'video', durationSec: 65 } });
    expect(nodes(tree, 'video')).toHaveLength(0);
    expect(text(tree)).toContain('1:05');
  });
});
