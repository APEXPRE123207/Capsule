



import { afterEach, expect, it, vi } from 'vitest';
import { canPlayBackgroundVideo, watchBackgroundVideo } from '../backgroundVideoPlayback';
afterEach(() => vi.unstubAllGlobals());
it('pauses hidden and transparent video, restores its position, and removes observers', () => {
  const page = Object.assign(new EventTarget(), { hidden: false });
  vi.stubGlobal('document', page);
  let mutated: () => void = () => { };
  const disconnect = vi.fn();
  vi.stubGlobal('MutationObserver', class {
    constructor(callback: () => void) { mutated = callback; }
    observe = vi.fn(); disconnect = disconnect;
  });
  const video = {
    parentElement: { style: { opacity: '0.3' } }, currentTime: 12, paused: true, ended: false,
    play: vi.fn(() => { video.paused = false; return Promise.resolve(); }), pause: vi.fn(() => { video.paused = true; })
  };
  const element = video as unknown as HTMLVideoElement;
  const cleanup = watchBackgroundVideo(element);
  expect(video.play).toHaveBeenCalledOnce();
  page.hidden = true; page.dispatchEvent(new Event('visibilitychange'));
  expect(video.paused).toBe(true); expect(canPlayBackgroundVideo(element)).toBe(false);
  page.hidden = false; page.dispatchEvent(new Event('visibilitychange'));
  expect(video.play).toHaveBeenCalledTimes(2); expect(video.currentTime).toBe(12);
  video.parentElement.style.opacity = '0'; mutated(); expect(video.paused).toBe(true);
  video.parentElement.style.opacity = '0.5'; mutated(); expect(video.play).toHaveBeenCalledTimes(3);
  cleanup(); expect(disconnect).toHaveBeenCalledOnce();
  page.dispatchEvent(new Event('visibilitychange')); expect(video.play).toHaveBeenCalledTimes(3);
});
it('does not restart an ended non-looping video when it becomes visible', () => {
  vi.stubGlobal('document', { hidden: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  const video = { paused: true, ended: true, pause: vi.fn(), play: vi.fn() };
  watchBackgroundVideo(video as unknown as HTMLVideoElement)();
  expect(video.play).not.toHaveBeenCalled();
});
