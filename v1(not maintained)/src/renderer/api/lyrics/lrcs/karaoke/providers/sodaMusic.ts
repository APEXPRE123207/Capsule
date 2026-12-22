

import { logger } from '../../../../../utils/logger';
import { parseSyncedLines } from '../parsers';
import { searchWithScoring } from '../../normal/matcher';
import type { SearchCandidate } from '../../normal/searchTypes';
import type { KaraokeLine } from '../types';
import { instrumentalLyricText } from '../../instrumental';
import type { QishuiSong } from '../../../../../../shared/qishuiBusiness';

const LOG_TAG = '[KaraokeSodaMusic]';

async function searchSodaMusicApi(query: string): Promise<SearchCandidate[]> {
  const result = await window.api.qishuiSearch(query, { limit: 18 });
  const auth = result.loggedIn ? 'login' : result.publicCatalog ? 'public' : 'unknown';
  logger.info(`${LOG_TAG} Search auth=${auth}, query="${query}", results=${Array.isArray(result.songs) ? result.songs.length : 0}`);
  const songs = Array.isArray(result.songs) ? result.songs as QishuiSong[] : [];
  return songs.map((song) => {
    const mappedArtists = song.artists?.map((artist) => artist.name || '').filter(Boolean) ?? [];
    return {
      id: String(song.providerSongId || song.id || ''),
      title: song.name || '',
      artists: mappedArtists.length > 0 ? mappedArtists : (song.artist ? [song.artist] : []),
      album: song.album || '',
      durationMs: song.duration,
    };
  }).filter((song) => song.id && song.title);
}

async function fetchKaraokeByTrackId(trackId: string): Promise<KaraokeLine[] | null> {
  const detailJson = await window.api.qishuiLyrics(trackId);
  const auth = detailJson && typeof detailJson.auth === 'string' ? detailJson.auth : 'unknown';
  const content = detailJson && typeof detailJson.lyric === 'string' ? detailJson.lyric : null;
  
  if (!content && detailJson?.instrumental) {
    logger.info(`${LOG_TAG} Instrumental, trackId=${trackId}, auth=${auth}`);
    return [{ time_ms: 0, duration_ms: 0, text: instrumentalLyricText(), syllables: [], instrumental: true }];
  }
  if (!content) {
    logger.warn(`${LOG_TAG} Empty lyrics, trackId=${trackId}, auth=${auth}`);
    return null;
  }

  const lines = parseSyncedLines(content, 'prefix', 'relative');
  
  if (!lines.some((line) => line.syllables.length > 0)) {
    logger.warn(`${LOG_TAG} 解析出 0 行逐字, trackId=${trackId}, auth=${auth}`);
    return null;
  }
  logger.info(`${LOG_TAG} 获取成功, trackId=${trackId}, auth=${auth}, 行数=${lines.length}`);
  return lines;
}

export async function fetchKaraokeFromSodaMusic(title: string, artist: string): Promise<KaraokeLine[] | null> {
  logger.info(`${LOG_TAG} 开始获取逐字, title="${title}", artist="${artist}"`);

  const matched = await searchWithScoring(
    { title, artist },
    searchSodaMusicApi,
    5, // minScore
    7, // wowScore
  );

  if (!matched) {
    logger.warn(`${LOG_TAG} 无匹配歌曲`);
    return null;
  }

  logger.info(`${LOG_TAG} 匹配到: "${matched.title}" - "${matched.artists.join(', ')}" (id=${matched.id})`);
  return fetchKaraokeByTrackId(matched.id);
}
