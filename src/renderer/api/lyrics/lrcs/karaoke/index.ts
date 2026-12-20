

/**
 * @file index.ts
       
 * @docs https://github.com/cXp1r/lyricify-lyrics-provider-rs
 */

import type { KaraokeLine } from './types';
import { fetchKaraokeFromNetease } from './providers/netease';
import { fetchKaraokeFromQQMusic } from './providers/qqmusic';
import { fetchKaraokeFromKugou } from './providers/kugou';
import { fetchKaraokeFromSodaMusic } from './providers/sodaMusic';
import { fetchKaraokeFromAppleMusic } from './providers/appleMusic';
import { fetchKaraokeFromMoeKoe } from './providers/moeKoe';

export type { KaraokeLine, KaraokeSyllable } from './types';
export { fetchKaraokeFromNetease } from './providers/netease';
export { fetchKaraokeFromQQMusic } from './providers/qqmusic';
export { fetchKaraokeFromKugou } from './providers/kugou';
export { fetchKaraokeFromSodaMusic } from './providers/sodaMusic';
export { fetchKaraokeFromAppleMusic } from './providers/appleMusic';
export { fetchKaraokeFromMoeKoe } from './providers/moeKoe';

type Provider = 'netease' | 'qqmusic' | 'kugou' | 'sodamusic' | 'applemusic' | 'moekoe';

type FetchFn = (title: string, artist: string) => Promise<KaraokeLine[] | null>;

const PROVIDER_MAP: Record<Provider, FetchFn> = {
  netease: fetchKaraokeFromNetease,
  qqmusic: fetchKaraokeFromQQMusic,
  kugou: fetchKaraokeFromKugou,
  sodamusic: fetchKaraokeFromSodaMusic,
  applemusic: fetchKaraokeFromAppleMusic,
  moekoe: fetchKaraokeFromMoeKoe,
};

const ALL_PROVIDERS: Provider[] = ['netease', 'qqmusic', 'kugou', 'sodamusic', 'applemusic', 'moekoe'];

const PROCESS_TO_PROVIDER: Array<{ pattern: RegExp; provider: Provider }> = [
  { pattern: /cloudmusic/i, provider: 'netease' },
  { pattern: /QQMusic/i, provider: 'qqmusic' },
  { pattern: /kugou/i, provider: 'kugou' },
  { pattern: /汽水音乐/i, provider: 'sodamusic' },
  { pattern: /qishui/i, provider: 'sodamusic' },
  { pattern: /soda.?music/i, provider: 'sodamusic' },
  { pattern: /AppleMusicWin|AppleInc\.AppleMusic/i, provider: 'applemusic' },
  { pattern: /MoeKoe/i, provider: 'moekoe' },
];

const SOURCE_SETTING_TO_PROVIDER: Record<string, Provider> = {
  'netease-only': 'netease',
  'qqmusic-only': 'qqmusic',
  'kugou-only': 'kugou',
  'sodamusic-only': 'sodamusic',
  'applemusic-only': 'applemusic',
  'moekoe-only': 'moekoe',
};

function detectProviderFromProcess(sourceAppId: string): Provider | null {
  if (!sourceAppId) return null;
  const lower = sourceAppId.toLowerCase();
  const matched = PROCESS_TO_PROVIDER.find(({ pattern }) => pattern.test(lower));
  return matched?.provider ?? null;
}

async function tryProviders(
  providers: Provider[],
  title: string,
  artist: string,
): Promise<KaraokeLine[] | null> {
  return providers.reduce<Promise<KaraokeLine[] | null>>(async (prevPromise, p) => {
    const prev = await prevPromise;
    if (prev && prev.length > 0) return prev;
    try {

      const result = (await PROVIDER_MAP[p](title, artist))?.filter((line) => line.text.trim() !== '');
      if (result && result.length > 0) return result;
    } catch {

    }
    return null;
  }, Promise.resolve(null));
}

async function readLyricsSourceSetting(): Promise<string> {
  try {
    return await window.api.musicLyricsSourceGet();
  } catch {
    return 'auto';
  }
}

async function resolveSourceAppId(): Promise<string> {
  try {
    const resp = await window.api.musicDetectSourceAppId();
    if (!resp?.ok || !resp.sources || resp.sources.length === 0) return '';
    const playing = resp.sources.find((s) => s.isPlaying && s.hasTitle);
    return (playing ?? resp.sources[0]).sourceAppId ?? '';
  } catch {
    return '';
  }
}

export async function fetchKaraokeLyrics(
  title: string,
  artist: string,
  sourceAppId?: string,
): Promise<KaraokeLine[] | null> {
  const setting = await readLyricsSourceSetting();

  if (setting === 'lrclib-only') {
    return null;
  }

  const forced = SOURCE_SETTING_TO_PROVIDER[setting];
  if (forced) {
    return tryProviders([forced], title, artist);
  }

  const appId = sourceAppId ?? await resolveSourceAppId();
  const primary = detectProviderFromProcess(appId);

  if (primary) {
    const fallback = ALL_PROVIDERS.filter((p) => p !== primary);
    return tryProviders([primary, ...fallback], title, artist);
  }
  return tryProviders(ALL_PROVIDERS, title, artist);
}
