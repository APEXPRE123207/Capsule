

import { cleanArtist, cleanTitle } from '../../normal/helpers';
import { requestJsonWithLog } from '../../normal/request';
import { parseSyncedLines } from '../parsers';
import type { KaraokeLine } from '../types';

const NETEASE_HEADERS = {
  Referer: 'https://music.163.com',
  'User-Agent': 'Mozilla/5.0',
  'Content-Type': 'application/x-www-form-urlencoded',
};

async function searchKaraokeNetease(queryTitle: string, queryArtist: string): Promise<KaraokeLine[] | null> {
  const query = `${queryTitle} ${queryArtist}`.trim();
  try {
    const searchJson = await requestJsonWithLog<Record<string, unknown>>(
      'https://music.163.com/api/search/get/web',
      {
        method: 'POST',
        headers: NETEASE_HEADERS,
        body: `s=${encodeURIComponent(query)}&type=1&limit=20&offset=0`,
      },
    );
    if (!searchJson) return null;

    const result = searchJson.result as Record<string, unknown> | undefined;
    const songs = result?.songs as unknown[] | undefined;
    if (!songs || songs.length === 0) return null;

    const first = songs[0] as Record<string, unknown>;
    const id = typeof first.id === 'number' ? String(first.id) : String(first.id ?? '');
    if (!id) return null;

    const lrcJson = await requestJsonWithLog<Record<string, unknown>>(
      'https://interface3.music.163.com/api/song/lyric/v1',
      {
        method: 'POST',
        headers: NETEASE_HEADERS,
        body: `id=${id}&lv=-1&kv=-1&tv=-1&rv=-1&yv=-1&ytv=-1&yrv=-1`,
      },
    );
    if (!lrcJson) return null;

    const yrc = (lrcJson.yrc as { lyric?: string } | undefined)?.lyric;
    if (!yrc) return null;

    const lines = parseSyncedLines(yrc, 'prefix', 'absolute');
    
    return lines.some((line) => line.syllables.length > 0) ? lines : null;
  } catch {
    return null;
  }
}

export async function fetchKaraokeFromNetease(title: string, artist: string): Promise<KaraokeLine[] | null> {
  const raw = await searchKaraokeNetease(title, artist);
  if (raw) return raw;

  const cleanedTitle = cleanTitle(title);
  const cleanedArtist = cleanArtist(artist);
  if (cleanedTitle !== title || cleanedArtist !== artist) {
    return searchKaraokeNetease(cleanedTitle, cleanedArtist);
  }
  return null;
}
