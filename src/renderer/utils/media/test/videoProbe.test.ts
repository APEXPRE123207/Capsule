



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import probeVideo from '../videoProbe';

let video: {
  src: string;
  videoWidth: number;
  videoHeight: number;
  duration: number;
  onloadedmetadata: (() => void) | null;
  onloadeddata: (() => void) | null;
  onerror: (() => void) | null;
  pause: ReturnType<typeof vi.fn>;
  load: ReturnType<typeof vi.fn>;
  removeAttribute: ReturnType<typeof vi.fn>;
};
const drawImage = vi.fn();
const createElement = vi.fn();
let canvas: { width: number; height: number; getContext: ReturnType<typeof vi.fn>; toDataURL: ReturnType<typeof vi.fn> };

beforeEach(() => {
  vi.useFakeTimers();
  video = {
    src: '', videoWidth: 3840, videoHeight: 2160, duration: 12,
    onloadedmetadata: null, onloadeddata: null, onerror: null,
    pause: vi.fn(), load: vi.fn(), removeAttribute: vi.fn(),
  };
  canvas = { width: 0, height: 0, getContext: vi.fn(() => ({ drawImage })), toDataURL: vi.fn(() => 'data:poster') };
  createElement.mockImplementation((tag: string) => tag === 'video' ? video : canvas);
  vi.stubGlobal('document', { createElement });
});

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('video probe resources', () => {
  it('releases the decoder and handlers once metadata is available', async () => {
    const result = probeVideo('capsule-media://album/video', new AbortController().signal);
    video.onloadedmetadata?.();
    expect(await result).toEqual({ width: 3840, height: 2160, durationSec: 12 });
    expect(video.pause).toHaveBeenCalledOnce();
    expect(video.removeAttribute).toHaveBeenCalledWith('src');
    expect(video.load).toHaveBeenCalledOnce();
    expect(video.onloadedmetadata).toBeNull();
    expect(video.onerror).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each(['abort', 'error', 'timeout'])('releases failed probes on %s', async (reason) => {
    const controller = new AbortController();
    const result = probeVideo('capsule-media://album/video', controller.signal);
    if (reason === 'abort') controller.abort();
    if (reason === 'error') video.onerror?.();
    if (reason === 'timeout') await vi.advanceTimersByTimeAsync(15000);
    expect(await result).toBeNull();
    expect(video.load).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not create a decoder when the caller has already left', async () => {
    const controller = new AbortController();
    controller.abort();
    expect(await probeVideo('url', controller.signal)).toBeNull();
    expect(createElement).not.toHaveBeenCalled();
  });

  it('downscales 4K posters and releases their canvas backing store', async () => {
    const result = probeVideo('url', new AbortController().signal, true);
    video.onloadeddata?.();
    expect((await result)?.poster).toBe('data:poster');
    expect(drawImage).toHaveBeenCalledWith(video, 0, 0, 640, 360);
    expect(canvas.width).toBe(0);
    expect(canvas.height).toBe(0);
    expect(video.onloadeddata).toBeNull();
  });

  it('keeps usable metadata for live streams when the canvas context is unavailable', async () => {
    video.duration = Infinity;
    canvas.getContext.mockReturnValueOnce(null);
    const pending = probeVideo('url', new AbortController().signal, true);
    video.onloadeddata?.();
    expect(await pending).toEqual({ width: 3840, height: 2160, durationSec: 0 });
    expect(canvas.width).toBe(0);
    expect(canvas.height).toBe(0);
    expect(video.load).toHaveBeenCalledOnce();
  });

  it('contains canvas security errors while releasing video and canvas resources', async () => {
    canvas.getContext.mockImplementationOnce(() => { throw new Error('canvas blocked'); });
    const pending = probeVideo('url', new AbortController().signal, true);
    video.onloadeddata?.();
    expect(await pending).toEqual({ width: 3840, height: 2160, durationSec: 12 });
    expect(canvas.width).toBe(0);
    expect(canvas.height).toBe(0);
    expect(video.load).toHaveBeenCalledOnce();
  });
});
