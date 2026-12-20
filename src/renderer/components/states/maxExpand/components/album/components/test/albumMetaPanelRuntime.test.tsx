



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, resetHook, unmountHook } from '../../hooks/test/albumHookHarness';
import { byClass, invoke, text } from '../../../../../test/tree';
import type { AlbumMetaPanelProps } from '../../types/albumTypes';
const {
  AlbumMetaPanel
} = await import('../AlbumMetaPanel');
let props: AlbumMetaPanelProps;
beforeEach(() => {
  resetHook();
  props = {
    activeItem: {
      id: 1,
      name: 'a',
      path: 'C:/a',
      ext: '',
      mediaType: 'image',
      addedAt: 0
    },
    activeMeta: undefined,
    onSetAsIslandBackground: vi.fn()
  };
});
afterEach(unmountHook);
describe('album metadata optional fields', () => {
  it.each(['', 'png', 'jpg', 'jpeg'])('renders format %s and the appropriate empty EXIF notice', (ext) => {
    props.activeItem.ext = ext;
    const tree = renderHook(AlbumMetaPanel, props);
    expect(text(tree).includes('albumTab.meta.exifEmpty')).toBe(ext === 'jpg' || ext === 'jpeg');
    invoke(byClass(tree, 'album-meta-apply-btn'), 'onClick');
    expect(props.onSetAsIslandBackground).toHaveBeenCalledWith(props.activeItem);
  });
  it('renders sparse EXIF without unavailable field rows', () => {
    props.activeMeta = {
      exif: {
        make: 'Camera'
      }
    };
    const tree = renderHook(AlbumMetaPanel, props);
    expect(text(tree)).toContain('Camera');
    expect(text(tree)).not.toContain('albumTab.meta.model');
    expect(text(tree)).not.toContain('albumTab.meta.dateTimeOriginal');
    expect(text(tree)).not.toContain('albumTab.meta.exposure');
    expect(text(tree)).not.toContain('albumTab.meta.fNumber');
    expect(text(tree)).not.toContain('albumTab.meta.iso');
    expect(text(tree)).not.toContain('albumTab.meta.focalLength');
  });
  it('renders date and exposure EXIF without manufacturer fields', () => {
    props.activeMeta = {
      exif: {
        iso: 100,
        dateTimeOriginal: '2026:10:06 10:00:00',
        exposureTime: '1/250s'
      }
    };
    const tree = renderHook(AlbumMetaPanel, props);
    expect(text(tree)).toContain('2026:10:06 10:00:00');
    expect(text(tree)).toContain('1/250s');
    expect(text(tree)).toContain('ISO 100');
    expect(text(tree)).not.toContain('albumTab.meta.make');
  });
  it('renders video codec/fps fallbacks instead of image EXIF', () => {
    props.activeItem.mediaType = 'video';
    const tree = renderHook(AlbumMetaPanel, props);
    expect(text(tree)).toContain('albumTab.meta.codec-');
    expect(text(tree)).toContain('albumTab.meta.fps-');
    expect(text(tree)).not.toContain('albumTab.meta.exifEmpty');
  });
});
