// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License

import type { LyricLine } from '../types';

export function parseLrc(lrcText: string): LyricLine[] {
  if (!lrcText) return [];
  const lines: LyricLine[] = [];
  const re = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  for (const rawLine of lrcText.split(/\r?\n/)) {
    const times: number[] = [];
    let match: RegExpExecArray | null;
    re.lastIndex = 0;
    while ((match = re.exec(rawLine)) !== null) {
      const min = parseInt(match[1], 10);
      const sec = parseInt(match[2], 10);
      const frac = match[3] ? parseInt(match[3].padEnd(3, '0'), 10) : 0;
      times.push(min * 60000 + sec * 1000 + frac);
    }
    const text = rawLine.replace(re, '').trim();
    if (!text || times.length === 0) continue;
    for (const timeMs of times) lines.push({ timeMs, text });
  }
  lines.sort((a, b) => a.timeMs - b.timeMs);
  return lines;
}

export function findActiveLyricIndex(lines: LyricLine[], positionMs: number, offsetMs = 0): number {
  if (!lines.length) return -1;
  const pos = positionMs + offsetMs;
  let idx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].timeMs <= pos) idx = i;
    else break;
  }
  return idx;
}
