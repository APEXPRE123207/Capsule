

import type { LyricsFetchResult, LyricLine } from '../types';
import { parseKrc } from '../helpers';
import { missingTranslationLyrics, parseTranslationLyrics } from '../translation';
import { logger } from '../../../../../utils/logger';
import { searchWithScoring } from '../matcher';
import { instrumentalLyricText } from '../../instrumental';
import type { SearchCandidate } from '../searchTypes';
import type { QishuiSong } from '../../../../../../shared/qishuiBusiness';

const LOG_TAG = '[SodaMusic]';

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

async function fetchLyricsByTrackId(trackId: string): Promise<LyricsFetchResult | null> {
  const detailJson = await window.api.qishuiLyrics(trackId);
  const auth = detailJson && typeof detailJson.auth === 'string' ? detailJson.auth : 'unknown';
  const content = detailJson && typeof detailJson.lyric === 'string' ? detailJson.lyric : null;
  
  if (!content && detailJson?.instrumental) {
    logger.info(`${LOG_TAG} Instrumental, trackId=${trackId}, auth=${auth}`);
    return { lyrics: [{ time_ms: 0, text: instrumentalLyricText(), instrumental: true }], translation: missingTranslationLyrics() };
  }
  if (!content) {
    logger.warn(`${LOG_TAG} Empty lyrics, trackId=${trackId}, auth=${auth}`);
    return null;
  }

  const lines = parseKrc(content);
  if (lines.length === 0) {
    logger.warn(`${LOG_TAG} KRC 解析后 0 行, trackId=${trackId}, auth=${auth}`);
    return null;
  }
  const translationText = detailJson && typeof detailJson.tlyric === 'string' ? detailJson.tlyric : null;
  const translation = parseTranslationLyrics(translationText);

  logger.info(`${LOG_TAG} 获取成功, trackId=${trackId}, auth=${auth}, 行数=${lines.length}, 翻译歌词状态=${translation.status}`);
  return { lyrics: lines, translation };
}

export async function fetchLyricsWithTranslationFromSodaMusic(
  title: string,
  artist: string,
): Promise<LyricsFetchResult | null> {
  logger.info(`${LOG_TAG} 开始获取, title="${title}", artist="${artist}"`);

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
  return fetchLyricsByTrackId(matched.id);
}

export async function fetchLyricsFromSodaMusic(title: string, artist: string): Promise<LyricLine[] | null> {
  const result = await fetchLyricsWithTranslationFromSodaMusic(title, artist);
  return result?.lyrics ?? null;
}
