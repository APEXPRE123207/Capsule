

/**
 * @file ttml.ts
       
 * @see https://github.com/cXp1r/lyricify-lyrics-provider-rs
 */

import type { KaraokeLine, KaraokeSyllable } from '../types';

function parseTimeMs(tag: string): number {
  const parts = tag.trim().split(':');
  if (parts.length !== 2 && parts.length !== 3) return 0;
  const seconds = parts.reduce((total, part) => total * 60 + Number(part), 0);
  return Math.round(seconds * 1000);
}

function findAttr(fragment: string, attr: string): string | null {
  const marker = `${attr}="`;
  const start = fragment.indexOf(marker);
  if (start === -1) return null;
  const valueStart = start + marker.length;
  const valueEnd = fragment.indexOf('"', valueStart);
  if (valueEnd === -1) return null;
  return fragment.substring(valueStart, valueEnd);
}

function decodeXmlText(text: string): string {
  const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'' };
  return text.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);/g, (entity: string, name: string) => {
    if (!name.startsWith('#')) return entities[name];
    const hexadecimal = name.startsWith('#x');
    const point = Number.parseInt(name.slice(hexadecimal ? 2 : 1), hexadecimal ? 16 : 10);
    if (point <= 0 || point > 0x10ffff || (point >= 0xd800 && point <= 0xdfff)) return entity;
    return String.fromCodePoint(point);
  });
}

function parseSyllableLine(pBlock: string): KaraokeLine | null {

  const openingEnd = pBlock.indexOf('>');
  const lineAttrs = pBlock.slice(0, openingEnd);
  const lineStartStr = findAttr(lineAttrs, 'in');
  const lineEndStr = findAttr(lineAttrs, 'nd');
  if (!lineStartStr || !lineEndStr) return null;

  const lineStart = parseTimeMs(lineStartStr);
  const lineEnd = parseTimeMs(lineEndStr);
  const lineDur = Math.max(0, lineEnd - lineStart);

  const syllables: KaraokeSyllable[] = [];
  const timings: (Omit<KaraokeSyllable, 'text'> | null)[] = [];
  let lastTiming: Omit<KaraokeSyllable, 'text'> | null = null;
  let leadingText = '';
  let fullText = '';
  const content = pBlock.slice(openingEnd + 1, pBlock.lastIndexOf('</p>'));
  const tokenRe = /<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|(<\/?span\b[^>]*>)|<[^>]*>|([^<]+)/g;
  let m: RegExpExecArray | null;

  while ((m = tokenRe.exec(content)) !== null) {
    const [, cdata, span, nodeText] = m;
    if (span) {
      if (span.startsWith('</')) {
        timings.pop();
      } else if (!/\/\s*>$/.test(span)) {
        const start = findAttr(span, 'in');
        const end = findAttr(span, 'nd');
        timings.push(start && end ? {
          start_offset_ms: Math.max(0, parseTimeMs(start) - lineStart),
          duration_ms: Math.max(0, parseTimeMs(end) - parseTimeMs(start)),
        } : timings.at(-1) ?? null);
      }
      continue;
    }
    const text = cdata ?? decodeXmlText(nodeText ?? '');
    if (!text) continue;
    fullText += text;
    const timing = timings.at(-1) ?? null;
    const previous = syllables.at(-1);
    if (timing && (timing !== lastTiming || !previous)) {
      syllables.push({ ...timing, text: leadingText + text });
      leadingText = '';
      lastTiming = timing;
    } else if (previous) {
      previous.text += text;
    } else {
      leadingText += text;
    }
  }

  return {
    syllables,
    time_ms: lineStart,
    duration_ms: lineDur,
    text: fullText,
  };
}

function parseSyllables(ttml: string): KaraokeLine[] {
  const lines: KaraokeLine[] = [];
  const pRe = /<p\b[^>]*>[\s\S]*?<\/p>/g;
  let m: RegExpExecArray | null;

  while ((m = pRe.exec(ttml)) !== null) {
    const line = parseSyllableLine(m[0]);
    if (line) lines.push(line);
  }

  lines.sort((a, b) => a.time_ms - b.time_ms);
  return lines;
}

function parseWordLevel(ttml: string): KaraokeLine[] {
  if (/<p\b/.test(ttml)) {
    return parseSyllables(ttml)
      .map((line) => ({ ...line, text: line.text.trim() }))
      .filter((line) => line.text.length > 0);
  }
  const lines: KaraokeLine[] = [];

  const divIdx = ttml.indexOf('<div');
  if (divIdx === -1) return lines;
  const body = ttml.substring(divIdx);

  const attrRe = /=("(\d{1,2}:\d{2}:\d{2}\.\d{2})")/g;
  let m: RegExpExecArray | null;
  const times: number[] = [];

  while ((m = attrRe.exec(body)) !== null) {
    times.push(parseTimeMs(m[2]));
  }

  const textRe = />([^<]+)</g;
  const texts: string[] = [];
  while ((m = textRe.exec(body)) !== null) {
    const t = decodeXmlText(m[1]).trim();
    if (t) texts.push(t);
  }

  const count = Math.min(Math.floor(times.length / 2), texts.length);
  for (let i = 0; i < count; i++) {
    const st = times[i * 2];
    const et = times[i * 2 + 1];
    lines.push({
      time_ms: st,
      duration_ms: Math.max(0, et - st),
      text: texts[i],
      syllables: [],
    });
  }

  lines.sort((a, b) => a.time_ms - b.time_ms);
  return lines;
}

export function parseTTML(ttml: string): KaraokeLine[] {
  if (!ttml) return [];
  const hasSpan = ttml.includes('<span');
  return hasSpan ? parseSyllables(ttml) : parseWordLevel(ttml);
}
