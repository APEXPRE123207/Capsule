



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLyricModeSetting } from '../useLyricModeSetting';
import { flushHookEffects, renderHook, resetHook, settleHook, unmountHook } from '../../../../../hooks/test/startupHookHarness';
vi.mock('react', async (original) => {
  const actual = await original<typeof import('react')>();
  const { createHookReactMock } = await import('../../../../../hooks/test/startupHookHarness');
  return createHookReactMock(actual);
});
const get = vi.fn();
const set = vi.fn();
const unsubscribe = vi.fn();
let notify!: (channel: string, value: unknown) => void;
beforeEach(() => {
  resetHook();
  get.mockReset().mockResolvedValue(false);
  set.mockReset().mockResolvedValue(undefined);
  unsubscribe.mockReset();
  vi.stubGlobal('window', {
    api: {
      musicLyricsKaraokeGet: get,
      musicLyricsKaraokeSet: set,
      onSettingsChanged: (listener: typeof notify) => { notify = listener; return unsubscribe; },
    }
  });
});
afterEach(() => { unmountHook(); vi.unstubAllGlobals(); });
describe('guide lyric-mode settings', () => {
  it.each([false, true])('loads persisted value %s', async (value) => {
    get.mockResolvedValue(value);
    renderHook(useLyricModeSetting);
    flushHookEffects();
    await settleHook();
    expect(renderHook(useLyricModeSetting).karaoke).toBe(value);
  });
  it('contains read and write rejection and retains optimistic state', async () => {
    get.mockRejectedValue(new Error('read failed'));
    set.mockRejectedValue(new Error('write failed'));
    renderHook(useLyricModeSetting);
    flushHookEffects();
    await settleHook();
    expect(renderHook(useLyricModeSetting).karaoke).toBe(false);
    renderHook(useLyricModeSetting).setKaraoke(true);
    await settleHook();
    expect(set).toHaveBeenCalledWith(true);
    expect(renderHook(useLyricModeSetting).karaoke).toBe(true);
  });
  it('synchronizes matching settings events and removes subscriptions', async () => {
    renderHook(useLyricModeSetting);
    flushHookEffects();
    await settleHook();
    notify('other:channel', true);
    expect(renderHook(useLyricModeSetting).karaoke).toBe(false);
    notify('music:lyrics-karaoke', true);
    expect(renderHook(useLyricModeSetting).karaoke).toBe(true);
    notify('music:lyrics-karaoke', false);
    expect(renderHook(useLyricModeSetting).karaoke).toBe(false);
    notify('music:lyrics-karaoke', null);
    expect(renderHook(useLyricModeSetting).karaoke).toBe(false);
    unmountHook();
    expect(unsubscribe).toHaveBeenCalledOnce();
  });
});
