

export const YOUTUBE_MUSIC_PWA_SOURCE_ID = 'Chrome._crx_cinhimbnkkghhklpknlkffjgod';
const LEGACY_YOUTUBE_MUSIC_PWA_SOURCE_ID = '_crx_cinhimbnkkghhklpknlkffjgod';

export function canonicalizeMusicWhitelistEntry(value: string): string {
  const lower = value.toLowerCase();
  return lower === LEGACY_YOUTUBE_MUSIC_PWA_SOURCE_ID || lower === YOUTUBE_MUSIC_PWA_SOURCE_ID.toLowerCase()
    ? YOUTUBE_MUSIC_PWA_SOURCE_ID
    : value;
}

export function normalizeMusicWhitelist(list: string[]): string[] {
  return [...new Set(list.map(canonicalizeMusicWhitelistEntry))];
}
