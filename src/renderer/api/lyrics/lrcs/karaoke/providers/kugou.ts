

import { cleanArtist, cleanTitle } from '../../normal/helpers';
import { requestJsonWithLog } from '../../normal/request';
import { decryptKRC } from '../decrypt/krc';
import { parseSyncedLines } from '../parsers';
import type { KaraokeLine } from '../types';

async function searchKaraokeKugou(queryTitle: string, queryArtist: string): Promise<KaraokeLine[] | null> {
  const keyword = `${queryTitle} ${queryArtist}`.trim();
  try {
    const searchJson = await requestJsonWithLog<Record<string, unknown>>(
      `http://mobilecdn.kugou.com/api/v3/search/song?format=json&keyword=${encodeURIComponent(keyword)}&page=1&pagesize=20&showtype=1`,
    );
    if (!searchJson) return null;

    const data = searchJson.data as Record<string, unknown> | undefined;
    const infoList = data?.info as unknown[] | undefined;
    if (!infoList || infoList.length === 0) return null;

    const first = infoList[0] as Record<string, unknown>;
    const hash = typeof first.hash === 'string' ? first.hash : '';
    const duration = typeof first.duration === 'number' ? first.duration : undefined;
    if (!hash) return null;

    const durationParam = duration !== undefined ? `&duration=${duration * 1000}` : '';
    const lyricSearchJson = await requestJsonWithLog<Record<string, unknown>>(
      `https://lyrics.kugou.com/search?ver=1&man=yes&client=pc&keyword=${encodeURIComponent(keyword)}${durationParam}&hash=${hash}`,
    );
    if (!lyricSearchJson) return null;

    const candidates = lyricSearchJson.candidates as unknown[] | undefined;
    if (!candidates || candidates.length === 0) return null;

    const cand = candidates[0] as Record<string, unknown>;
    const candId = typeof cand.id === 'string' ? cand.id : String(cand.id ?? '');
    const accessKey = typeof cand.accesskey === 'string' ? cand.accesskey : '';
    if (!candId || !accessKey) return null;

    const dlJson = await requestJsonWithLog<Record<string, unknown>>(
      `https://lyrics.kugou.com/download?ver=1&client=pc&id=${candId}&accesskey=${accessKey}&fmt=krc&charset=utf8`,
    );
    if (!dlJson) return null;

    const content = typeof dlJson.content === 'string' ? dlJson.content : null;
    if (!content) return null;

    const plaintext = await decryptKRC(content);

    const lines = parseSyncedLines(plaintext, 'auto', 'relative');
    
    return lines.some((line) => line.syllables.length > 0) ? lines : null;
  } catch {
    return null;
  }
}

export async function fetchKaraokeFromKugou(title: string, artist: string): Promise<KaraokeLine[] | null> {
  const raw = await searchKaraokeKugou(title, artist);
  if (raw) return raw;

  const cleanedTitle = cleanTitle(title);
  const cleanedArtist = cleanArtist(artist);
  if (cleanedTitle !== title || cleanedArtist !== artist) {
    return searchKaraokeKugou(cleanedTitle, cleanedArtist);
  }
  return null;
}
