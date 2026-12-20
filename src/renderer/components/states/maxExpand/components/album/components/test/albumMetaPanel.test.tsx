



import { describe, expect, it, vi } from 'vitest';
import { render, nodes, trigger, text } from '../../../../test/componentHarness';
import { AlbumMetaPanel as Component } from '../AlbumMetaPanel';

describe('AlbumMetaPanel', () => {
  const item = { id: 'a', name: 'photo', ext: 'jpg', path: '/photo.jpg', mediaType: 'image', addedAt: 1 };
  it('shows missing JPEG EXIF and complete image EXIF without video metrics', () => {
    const empty = render(Component, { activeItem: item, activeMeta: null });
    expect(text(empty)).toContain('albumTab.meta.exifEmpty');
    const tree = render(Component, { activeItem: item, activeMeta: { width: 400, height: 300, exif: { make: 'Canon', model: 'R5', iso: 100, fNumber: 2.8, focalLength: 50 } } });
    expect(text(tree)).toContain('400 × 300');
    expect(text(tree)).toContain('Canon');
    expect(text(tree)).toContain('ISO 100');
    expect(text(tree)).not.toContain('albumTab.meta.codec');
  });
  it('shows video codec and FPS and sends the active item to background selection', () => {
    const onSetAsIslandBackground = vi.fn();
    const video = { ...item, mediaType: 'video', ext: 'mp4' };
    const tree = render(Component, {
      onSetAsIslandBackground,
      activeItem: video,
      activeMeta: {
        videoCodec: 'h264',
        fps: 29.97
      }
    });
    expect(text(tree)).toContain('h264');
    expect(text(tree)).toContain('29.97 FPS');
    expect(nodes(tree, '.album-meta-empty')).toHaveLength(0);
    trigger(tree, '.album-meta-apply-btn', 'onClick');
    expect(onSetAsIslandBackground).toHaveBeenCalledWith(video);
  });
});
