

import { vi } from 'vitest';
import useIslandStore from '../../../../store/slices';
import { resetLifecycle } from '../../../components/test/contentLifecycleHarness';
import { MUSIC_OUTER_GLOW_EFFECT_STORE_KEY } from '../config/lyricsConstants';
export const settings = { karaoke: false, clock: true, glow: true };
export const contentApi = {
  musicLyricsEnabledGet: vi.fn(() => Promise.resolve(true)),
  musicLyricsKaraokeGet: vi.fn(() => Promise.resolve(settings.karaoke)),
  musicLyricsClockGet: vi.fn(() => Promise.resolve(settings.clock)),
  musicLyricsCalibrateEnabledGet: vi.fn(() => Promise.resolve(true)),
  musicLyricsCalibrateDelayGet: vi.fn(() => Promise.resolve(20)),
  storeRead: vi.fn((key: string) => Promise.resolve<unknown>(key === MUSIC_OUTER_GLOW_EFFECT_STORE_KEY ? settings.glow : undefined)),
  collapseWindow: vi.fn(), enableMousePassthrough: vi.fn(), expandWindowLyrics: vi.fn(),
};
export let contentWindow: EventTarget;

export function resetContent(state: 'lyrics' | 'lyricsTranslation' = 'lyrics'): void {
  resetLifecycle(); vi.clearAllMocks(); vi.useFakeTimers(); vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
  Object.assign(settings, { karaoke: false, clock: true, glow: true });
  contentWindow = Object.assign(new EventTarget(), { api: contentApi, location: { hostname: 'localhost' } });
  vi.stubGlobal('window', contentWindow);
  useIslandStore.setState({
    state, uiStateLocked: false, isMusicPlaying: true, isPlaying: true, coverImage: 'cover://album',
    dominantColor: [10, 20, 30], lyricsLoading: false, currentPositionMs: 1500,
    syncedLyrics: [{ time_ms: 1000, text: 'original' }, { time_ms: 2000, text: 'second' }],
    mediaInfo: { title: 'Album title', artist: 'Artist', album: '', duration_ms: 3000 },
    translationLyrics: { status: 'available', lines: [{ time_ms: 1000, text: '翻译' }, { time_ms: 2000, text: '第二行' }] }
  });
}

export function contentSetting(type: string, detail: unknown): void {
  contentWindow.dispatchEvent(new CustomEvent(type, { detail }));
}
