

import { create } from 'zustand';

export const LYRICS_ENABLED_CHANNEL = 'music:lyrics-enabled';

interface LyricsDisplayState {

  lyricsEnabled: boolean | null;
}

export const useLyricsDisplayStore = create<LyricsDisplayState>(() => ({ lyricsEnabled: null }));

let reading: Promise<boolean> | null = null;

export function isSongTitleMode(): boolean {
  return useLyricsDisplayStore.getState().lyricsEnabled === false;
}

async function readSaved(): Promise<boolean> {
  let saved = false;
  try {
    saved = await window.api.musicLyricsEnabledGet();
  } catch (error) {
    console.error('[lyrics] read lyrics-enabled failed:', error);
  }
  const { lyricsEnabled } = useLyricsDisplayStore.getState();
  if (lyricsEnabled !== null) return lyricsEnabled;
  useLyricsDisplayStore.setState({ lyricsEnabled: saved });
  return saved;
}

export function resolveLyricsEnabled(): Promise<boolean> {
  const { lyricsEnabled } = useLyricsDisplayStore.getState();
  if (lyricsEnabled !== null) return Promise.resolve(lyricsEnabled);
  reading ??= readSaved().finally(() => { reading = null; });
  return reading;
}

export function subscribeLyricsEnabled(): () => void {
  const apply = (channel: unknown, value: unknown): void => {
    if (channel === LYRICS_ENABLED_CHANNEL && typeof value === 'boolean') {
      useLyricsDisplayStore.setState({ lyricsEnabled: value });
    }
  };
  const onLocal = (event: Event): void => {
    const { detail } = event as CustomEvent<{ channel?: unknown; value?: unknown }>;
    apply(detail?.channel, detail?.value);
  };
  resolveLyricsEnabled().catch(() => { });
  const unsubscribe = window.api.onSettingsChanged(apply);
  window.addEventListener('island:setting-changed', onLocal);
  return () => {
    unsubscribe();
    window.removeEventListener('island:setting-changed', onLocal);
  };
}
