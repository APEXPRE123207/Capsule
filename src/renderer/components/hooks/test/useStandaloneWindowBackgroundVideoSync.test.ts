



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lifecycleHooks, renderWithHooks, resetLifecycle, runEffects, unmountHooks } from '../../components/test/contentLifecycleHarness';
import { hookMocks } from '../../test/elementHarness';
import { useStandaloneWindowBackgroundVideoSync } from '../useStandaloneWindowBackgroundVideoSync';
import { createVideo, registerVideoLoopTests, videoEvent, videoOptions } from './backgroundVideoHarness';
vi.mock('react', async (load) => ({ ...(await load<typeof import('react')>()), ...hookMocks, ...lifecycleHooks }));
beforeEach(() => { resetLifecycle(); vi.clearAllMocks(); });
afterEach(() => { unmountHooks(); });
registerVideoLoopTests('useStandaloneWindowBackgroundVideoSync', useStandaloneWindowBackgroundVideoSync);
describe('独立视频元数据和播放事件', () => {
  it.each([[-1, 0, 0, 0.25], [2, 4, 1, 3], [0.5, 2, 0.5, 2]])('回调使用最新音量%s/速度%s并关闭浏览器原生循环', async (volume, rate, expectedVolume, expectedRate) => {
    const video = createVideo(); const options = videoOptions(null);
    options.bgVideoVolume = volume; options.bgVideoRate = rate;
    const callbacks = renderWithHooks(() => useStandaloneWindowBackgroundVideoSync(options)); runEffects();
    callbacks.handleVideoLoadedMetadata(videoEvent(video.element));
    expect(video.target.volume).toBe(expectedVolume); expect(video.target.playbackRate).toBe(expectedRate); expect(video.target.loop).toBe(false);
    video.play.mockRejectedValue(new Error('autoplay-blocked'));
    callbacks.handleVideoCanPlay(videoEvent(video.element)); await Promise.resolve();
    expect(video.play).toHaveBeenCalledOnce();
    options.bgVideoVolume = 0.8;
    const updated = renderWithHooks(() => useStandaloneWindowBackgroundVideoSync(options)); runEffects();
    expect(updated.handleVideoCanPlay).not.toBe(callbacks.handleVideoCanPlay);
    video.play.mockResolvedValue(); updated.handleVideoCanPlay(videoEvent(video.element)); await Promise.resolve();
    expect(video.target.volume).toBe(0.8); expect(video.play).toHaveBeenCalledTimes(2);
  });
});
