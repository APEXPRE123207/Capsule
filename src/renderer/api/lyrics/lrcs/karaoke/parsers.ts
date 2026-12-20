

import type { KaraokeLine, KaraokeSyllable } from './types';

const LINE_RE = /\[(\d+),(\d+)\]([^\r\n]*?)(?=\[\d+,\d+\]|[\r\n]|$)/g;

const LRC_LINE_RE = /\[(\d+):(\d+)[.:](\d+)\]([^\r\n]*?)(?=\[\d+:\d+[.:]\d+\]|[\r\n]|$)/g;

const SYLLABLE_RE = /\((\d+),(\d+)(?:,\d+)?\)|<(\d+),(\d+)(?:,\d+)?>/g;

export type SyllableMode = 'prefix' | 'suffix' | 'auto';

export type OffsetKind = 'absolute' | 'relative';

function buildLine(
  lineMatch: RegExpExecArray,
  tokens: RegExpExecArray[],
  mode: 'prefix' | 'suffix',
  offsetKind: OffsetKind,
): KaraokeLine {
  const lineStart = parseInt(lineMatch[1], 10);
  const lineDur = parseInt(lineMatch[2], 10);
  const [, , , segment] = lineMatch;
  const syllables: KaraokeSyllable[] = tokens.map((token, index) => {
    const previous = tokens[index - 1];
    const next = tokens[index + 1];
    const tokenEnd = token.index + token[0].length;
    let text = mode === 'prefix'
      ? segment.slice(tokenEnd, next?.index ?? segment.length)
      : segment.slice(previous ? previous.index + previous[0].length : 0, token.index);
    if (mode === 'prefix' && index === 0) text = segment.slice(0, token.index) + text;
    if (mode === 'suffix' && !next) text += segment.slice(tokenEnd);
    const s = parseInt(token[1] ?? token[3], 10);
    const d = parseInt(token[2] ?? token[4], 10);
    return {
      text,
      start_offset_ms: offsetKind === 'absolute' ? Math.max(0, s - lineStart) : s,
      duration_ms: d,
    };
  }).filter((syllable) => syllable.text.length > 0);

  return {
    syllables,
    time_ms: lineStart,
    duration_ms: lineDur,
    text: tokens.length > 0 ? syllables.map((syllable) => syllable.text).join('') : segment.trim(),
  };
}

export function parseSyncedLines(
  lyrics: string,
  mode: SyllableMode,
  offsetKind: OffsetKind,
): KaraokeLine[] {
  const lines: KaraokeLine[] = [];
  const pending: Array<{ lineMatch: RegExpExecArray; tokens: RegExpExecArray[] }> = [];
  let coverageDifference = 0;

  Array.from(lyrics.matchAll(LINE_RE)).forEach((lineMatch) => {
    const [, , , segment] = lineMatch;
    if (!segment) return;
    const tokens = Array.from(segment.matchAll(SYLLABLE_RE));
    if (mode !== 'auto') {
      lines.push(buildLine(lineMatch, tokens, mode, offsetKind));
      return;
    }

    const [first] = tokens;
    const last = tokens[tokens.length - 1];
    if (first && last) {
      
      coverageDifference += segment.length - last.index - last[0].length - first.index;
    }
    pending.push({ lineMatch, tokens });
  });

  if (mode === 'auto') {
    const selectedMode = coverageDifference > 0 ? 'prefix' : 'suffix';
    pending.forEach(({ lineMatch, tokens }) => {
      lines.push(buildLine(lineMatch, tokens, selectedMode, offsetKind));
    });
  }
  return lines.sort((a, b) => a.time_ms - b.time_ms);
}

export function parseLRCAsKaraoke(lyrics: string): KaraokeLine[] {
  const out: KaraokeLine[] = [];
  Array.from(lyrics.matchAll(LRC_LINE_RE)).forEach((caps) => {
    const mm = parseInt(caps[1], 10);
    const ss = parseInt(caps[2], 10);
    const xx = parseInt(caps[3], 10);
    const text = caps[4].trim();
    if (!text) return;
    out.push({
      time_ms: mm * 60000 + ss * 1000 + xx * 10,
      duration_ms: 0,
      text,
      syllables: [],
    });
  });
  out.sort((a, b) => a.time_ms - b.time_ms);
  return out;
}
