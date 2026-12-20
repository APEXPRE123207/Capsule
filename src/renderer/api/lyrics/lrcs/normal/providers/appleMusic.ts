

/**
 * @file appleMusic.ts
       
 * @docs https://github.com/cXp1r/lyricify-lyrics-provider-rs
 */

import type { LyricLine } from '../types';
import { cleanArtist, cleanTitle } from '../helpers';
import { requestJsonWithLog } from '../request';
import { logger } from '../../../../../utils/logger';

const LOG_TAG = '[AppleMusic]';

const SEARCH_URL = 'https://itunes.apple.com/search';
const LOOKUP_URL = 'https://itunes.apple.com/lookup';

const BEARER_TOKEN = 'eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IldlYlBsYXlLaWQifQ.eyJpc3MiOiJBTVBXZWJQbGF5IiwiaWF0IjoxNzc3MjQwMjk4LCJleHAiOjE3ODQ0OTc4OTgsInJvb3RfaHR0cHNfb3JpZ2luIjpbImFwcGxlLmNvbSJdfQ.VYQzXEvKE1lE7AUim5cnBwge3aOWDOi1Y5E0gf6cUQeF3qLOS8clnzOkmiHySfr0wgGcDKM49l4YQe-K5GiuZg';

interface AppleMusicTrack {
  trackId: number;
  trackName: string;
  artistName: string;
  collectionName?: string;
  trackTimeMillis?: number;
}

interface SearchResult {
  resultCount: number;
  results: AppleMusicTrack[];
}

async function searchTracks(query: string): Promise<AppleMusicTrack[]> {
  const url = `${SEARCH_URL}?term=${encodeURIComponent(query)}&entity=song&limit=20&country=CN`;
  try {
    const json = await requestJsonWithLog<SearchResult>(url);
    if (!json?.results) return [];
    return json.results;
  } catch {
    return [];
  }
}

function matchTrack(tracks: AppleMusicTrack[], title: string, artist: string): AppleMusicTrack | null {
  const lowTitle = title.toLowerCase();
  const lowArtist = artist.toLowerCase();

  const exact = tracks.find(
    (t) => t.trackName.toLowerCase() === lowTitle && t.artistName.toLowerCase().includes(lowArtist),
  );
  if (exact) return exact;

  const fuzzy = tracks.find(
    (t) =>
      (t.trackName.toLowerCase().includes(lowTitle) || lowTitle.includes(t.trackName.toLowerCase())) &&
      (t.artistName.toLowerCase().includes(lowArtist) || lowArtist.includes(t.artistName.toLowerCase())),
  );
  if (fuzzy) return fuzzy;

  const titleOnly = tracks.find(
    (t) => t.trackName.toLowerCase().includes(lowTitle) || lowTitle.includes(t.trackName.toLowerCase()),
  );
  return titleOnly ?? tracks[0] ?? null;
}

function extractLinesFromTTML(ttml: string): LyricLine[] {
  if (!ttml) return [];
  const lines: LyricLine[] = [];
  const pRe = /<p\b([^>]*)>([\s\S]*?)<\/p>/g;
  let m: RegExpExecArray | null;

  while ((m = pRe.exec(ttml)) !== null) {
    const attrs = m[1];
    const content = m[2];

    const startStr = extractAttr(attrs, 'in');
    if (!startStr) continue;
    const timeMs = parseAppleTime(startStr);

    const text = content.replace(/<[^>]*>/g, '').trim();
    if (!text) continue;

    lines.push({ time_ms: timeMs, text });
  }

  lines.sort((a, b) => a.time_ms - b.time_ms);
  return lines;
}

function extractAttr(attrs: string, name: string): string | null {
  const marker = `${name}="`;
  const start = attrs.indexOf(marker);
  if (start === -1) return null;
  const valueStart = start + marker.length;
  const valueEnd = attrs.indexOf('"', valueStart);
  if (valueEnd === -1) return null;
  return attrs.substring(valueStart, valueEnd);
}

function parseAppleTime(tag: string): number {
  const t = tag.trim();
  const parts = t.split(':');
  let ms = 0;
  if (parts.length === 3) {
    ms += parseInt(parts[0], 10) * 3_600_000;
    ms += parseInt(parts[1], 10) * 60_000;
    const [sec, cs] = parts[2].split('.');
    ms += parseInt(sec, 10) * 1_000;
    ms += parseInt(cs, 10) * 10;
  } else if (parts.length === 2) {
    ms += parseInt(parts[0], 10) * 60_000;
    const [sec, cs] = parts[1].split('.');
    ms += parseInt(sec, 10) * 1_000;
    ms += parseInt(cs, 10) * 10;
  }
  return ms;
}

async function fetchTTML(trackId: number): Promise<string | null> {
  const url = `https://amp-api.music.apple.com/v1/catalog/cn/songs/${trackId}/syllable-lyrics?${encodeURIComponent('l[lyrics]')}=${encodeURIComponent('zh-hans-cn')}&${encodeURIComponent('l[script]')}=${encodeURIComponent('zh-Hans')}&extend=ttmlLocalizations`;

  try {
    const json = await requestJsonWithLog<Record<string, unknown>>(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${BEARER_TOKEN}`,
        Origin: 'https://music.apple.com',
      },
    });
    if (!json) return null;

    const data = json.data as unknown[] | undefined;
    if (!data || data.length === 0) return null;

    const item = data[0] as Record<string, unknown>;
    const attrs = item.attributes as Record<string, unknown> | undefined;
    const ttml = attrs?.ttmlLocalizations as string | undefined;
    return ttml || null;
  } catch {
    return null;
  }
}

async function searchAppleMusic(queryTitle: string, queryArtist: string): Promise<LyricLine[] | null> {
  const query = `${queryTitle} ${queryArtist}`.trim();
  try {
    const tracks = await searchTracks(query);
    if (tracks.length === 0) return null;

    const matched = matchTrack(tracks, queryTitle, queryArtist);
    if (!matched) return null;

    const ttml = await fetchTTML(matched.trackId);
    if (!ttml) return null;

    const lines = extractLinesFromTTML(ttml);
    return lines.length > 0 ? lines : null;
  } catch (err) {
    logger.warn(`${LOG_TAG} Fetch failed:`, err);
    return null;
  }
}

export async function fetchLyricsFromAppleMusic(title: string, artist: string): Promise<LyricLine[] | null> {
  const raw = await searchAppleMusic(title, artist);
  if (raw) return raw;

  const cleanedTitle = cleanTitle(title);
  const cleanedArtist = cleanArtist(artist);
  if (cleanedTitle !== title || cleanedArtist !== artist) {
    return searchAppleMusic(cleanedTitle, cleanedArtist);
  }
  return null;
}
