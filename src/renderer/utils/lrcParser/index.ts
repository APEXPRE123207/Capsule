

/**
 * @file index.ts
       
 */

import type { LyricLine } from '../../api/lyrics/lrcs/normal/types';

const META_PREFIXES = [
  '作词', '作曲', '编曲', '制作', '混音', '母带', '录音',
  'Lyrics by', 'Composed by', 'Produced by', 'Arranged by',
];

export function parseLrcTime(tag: string): number | null {
  const parts = tag.split(':');
  if (parts.length !== 2) return null;

  const min = parseInt(parts[0], 10);
  if (isNaN(min)) return null;

  const secParts = parts[1].split('.');
  if (!secParts.length) return null;

  const sec = parseInt(secParts[0], 10);
  if (isNaN(sec)) return null;

  let ms = 0;
  if (secParts.length > 1) {
    const frac = secParts[1].slice(0, 3);
    const val = parseInt(frac, 10);
    if (isNaN(val)) return null;
    ms = frac.length === 1 ? val * 100 : frac.length === 2 ? val * 10 : val;
  }

  return min * 60000 + sec * 1000 + ms;
}

export function parseSyncedLrc(lrc: string): LyricLine[] {
  return lrc
    .split('\n')
    .reduce<LyricLine[]>((acc, raw) => {
      const trimmed = raw.trim();
      if (!trimmed.startsWith('[')) return acc;
      const endIndex = trimmed.indexOf(']');
      if (endIndex === -1) return acc;
      const tag = trimmed.slice(1, endIndex);
      const text = trimmed.slice(endIndex + 1).trim();
      const timeMs = parseLrcTime(tag);
      if (timeMs !== null && text && !META_PREFIXES.some((prefix) => text.startsWith(prefix))) {
        acc.push({ time_ms: timeMs, text });
      }
      return acc;
    }, [])
    .sort((a, b) => a.time_ms - b.time_ms);
}

export function parseYrc(yrc: string): LyricLine[] {
  const wordTagRe = /\(\d+,\d+,\d+\)/g;

  return yrc
    .split('\n')
    .reduce<LyricLine[]>((acc, raw) => {
      const trimmed = raw.trim();
      if (!trimmed.startsWith('[')) return acc;
      const closeIdx = trimmed.indexOf(']');
      if (closeIdx === -1) return acc;

      const inner = trimmed.slice(1, closeIdx);
      const commaIdx = inner.indexOf(',');
      if (commaIdx === -1) return acc;

      const startMs = parseInt(inner.slice(0, commaIdx), 10);
      if (isNaN(startMs)) return acc;

      const textRaw = trimmed.slice(closeIdx + 1);
      const text = textRaw.replace(wordTagRe, '').trim();
      if (text && !META_PREFIXES.some((prefix) => text.startsWith(prefix))) {
        acc.push({ time_ms: startMs, text });
      }
      return acc;
    }, [])
    .sort((a, b) => a.time_ms - b.time_ms);
}

export function parseKrc(content: string): LyricLine[] {
  const isKrc = content.split('\n').some((l) => {
    const t = l.trim();
    if (!t.startsWith('[')) return false;
    const inner = t.slice(1);
    const comma = inner.indexOf(',');
    const close = inner.indexOf(']');
    if (comma === -1 || close === -1 || comma >= close) return false;
    return (
      inner.slice(0, comma).split('').every((ch) => ch >= '0' && ch <= '9') &&
      inner.slice(comma + 1, close).split('').every((ch) => ch >= '0' && ch <= '9')
    );
  });

  if (!isKrc) {
    return parseSyncedLrc(content);
  }

  const wordTagRe = /<\d+,\d+,\d+>/g;

  return content
    .split('\n')
    .reduce<LyricLine[]>((acc, raw) => {
      const trimmed = raw.trim();
      if (!trimmed || !trimmed.startsWith('[')) return acc;

      const closeIdx = trimmed.indexOf(']');
      if (closeIdx === -1) return acc;

      const inner = trimmed.slice(1, closeIdx);
      const commaIdx = inner.indexOf(',');
      if (commaIdx === -1) return acc;

      const startPart = inner.slice(0, commaIdx);
      const durPart = inner.slice(commaIdx + 1);

      if (
        !startPart.split('').every((ch) => ch >= '0' && ch <= '9') ||
        !durPart.split('').every((ch) => ch >= '0' && ch <= '9')
      ) {
        return acc;
      }

      const startMs = parseInt(startPart, 10);
      if (isNaN(startMs)) return acc;

      const textRaw = trimmed.slice(closeIdx + 1);
      const text = textRaw.replace(wordTagRe, '').trim();
      if (text && !META_PREFIXES.some((prefix) => text.startsWith(prefix))) {
        acc.push({ time_ms: startMs, text });
      }
      return acc;
    }, [])
    .sort((a, b) => a.time_ms - b.time_ms);
}

function normalize(s: string): string {
  return s
    .replace(/[\uff01-\uff5e]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/\u3000/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripBrackets(s: string): string {
  return s
    .replace(/[\(（\[【〔{＜<《][^)）\]】〕}＞>》]*[)）\]】〕}＞>》]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function cleanTitle(title: string): string {
  let result = normalize(title);
  result = stripBrackets(result);
  result = result.replace(/\s*(?:feat\.?|ft\.?|prod\.?|with)\s+.*/i, '');
  result = result.replace(/\s*-\s+.*$/i, '');
  result = result.replace(/\s*(?:remix|remaster(?:ed)?|live|acoustic|instrumental|demo|radio\s*edit|explicit|clean|deluxe|bonus\s*track|original\s*mix)\s*$/i, '');
  result = result.replace(/[.\-_~·]+$/, '').trim();
  return result || normalize(title);
}

export function cleanArtist(artist: string): string {
  let result = normalize(artist);
  result = stripBrackets(result);
  result = result.replace(/\s*(?:feat\.?|ft\.?|prod\.?|with)\s+.*/i, '');
  const parts = result.split(/[/,;&×·、]|\s+x\s+/i);
  result = (parts[0] || '').trim();
  result = result.replace(/^["'""'']+|["'""'']+$/g, '');
  return result || normalize(artist);
}

/**
 * 从 JSON 数组中提取首个有效的同步歌词
 * @param json - 包含 syncedLyrics 字段的对象数组
 * @returns 解析后的歌词行数组，无匹配时返回 null
 */
export function extractSyncedFromArray(json: unknown[]): LyricLine[] | null {
  let match: LyricLine[] | null = null;
  json.some((item) => {
    const synced = item && typeof item === 'object'
      ? (item as Record<string, unknown>).syncedLyrics
      : null;
    if (typeof synced !== 'string' || synced.length === 0) return false;
    const lines = parseSyncedLrc(synced);
    if (lines.length === 0) return false;
    match = lines;
    return true;
  });
  return match;
}

/**
 * 从 JSON 对象中提取同步歌词
 * @param json - 包含 syncedLyrics 字段的对象
 * @returns 解析后的歌词行数组，无匹配时返回 null
 */
export function extractSyncedFromObject(json: Record<string, unknown>): LyricLine[] | null {
  const synced = typeof json.syncedLyrics === 'string' ? json.syncedLyrics : null;
  if (!synced || synced.length === 0) return null;
  const lines = parseSyncedLrc(synced);
  return lines.length > 0 ? lines : null;
}
