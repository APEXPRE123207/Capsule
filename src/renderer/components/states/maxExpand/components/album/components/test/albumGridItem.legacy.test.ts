



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { AlbumGridItem } from '../AlbumGridItem';
import type { AlbumGridItemProps } from '../../types/albumTypes';

const { effectMock, stateMock, callbackMock } = vi.hoisted(() => ({ effectMock: vi.fn(), stateMock: vi.fn(), callbackMock: vi.fn() }));
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  useEffect: effectMock, useState: stateMock, useCallback: callbackMock,
  useRef: () => ({ current: {} }),
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('../../../../../../../utils/SvgIcon', () => ({ SvgIcon: { CANCEL: '', DELETE: '' } }));

let visible: boolean;
let intersect: (entries: Array<{ isIntersecting: boolean }>) => void;
const observe = vi.fn();
const disconnect = vi.fn();
const props: AlbumGridItemProps = {
  item: { id: 1, path: 'C:/video.mp4', name: 'video.mp4', ext: 'mp4', mediaType: 'video', addedAt: 1 },
  meta: { videoUrl: 'capsule-media://album/video', durationSec: 60 },
  selected: false, selectMode: false, gridVideoRefs: { current: {} },
  onToggleSelection: vi.fn(), onOpen: vi.fn(), onRemove: vi.fn(), onMouseEnter: vi.fn(), onMouseLeave: vi.fn(),
};

beforeEach(() => {
  visible = false;
  props.gridVideoRefs.current = {};
  stateMock.mockImplementation(() => [visible, (value: boolean) => { visible = value; }]);
  callbackMock.mockImplementation((callback: unknown) => callback);
  vi.stubGlobal('IntersectionObserver', class {
    observe = observe;

    disconnect = disconnect;

    constructor(callback: typeof intersect) { intersect = callback; }
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('album video visibility', () => {
  it('mounts the video only near the viewport and disconnects observation', () => {
    expect(renderToStaticMarkup(AlbumGridItem(props))).not.toContain('<video');
    const effect = effectMock.mock.calls[0][0] as () => (() => void);
    const cleanup = effect();
    expect(observe).toHaveBeenCalledOnce();
    intersect([{ isIntersecting: true }]);
    expect(renderToStaticMarkup(AlbumGridItem(props))).toContain('<video');
    intersect([{ isIntersecting: false }]);
    expect(renderToStaticMarkup(AlbumGridItem(props))).not.toContain('<video');
    cleanup();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('stops playback and releases the media source when a grid video unmounts', () => {
    AlbumGridItem(props);
    const setVideoRef = callbackMock.mock.calls[0][0] as (element: HTMLVideoElement | null) => void;
    const video = { pause: vi.fn(), removeAttribute: vi.fn(), load: vi.fn() };
    setVideoRef(video as unknown as HTMLVideoElement);
    setVideoRef(null);
    expect(video.pause).toHaveBeenCalledOnce();
    expect(video.removeAttribute).toHaveBeenCalledWith('src');
    expect(video.load).toHaveBeenCalledOnce();
    expect(props.gridVideoRefs.current[1]).toBeUndefined();
  });
});
