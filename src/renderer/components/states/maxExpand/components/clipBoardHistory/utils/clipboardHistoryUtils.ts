

/**
 * @file clipboardHistoryUtils.ts
       
 */

import { LOCAL_STORAGE_KEY, MS_PER_DAY, MS_PER_HOUR, STORE_KEY } from '../config/clipboardHistoryConfig';
import type { ClipboardCleanupRange, ClipboardHistoryFilter, ClipboardHistoryItem } from '../types/clipboardHistoryTypes';

export function normalizeClipboardText(text: string): string {
  return text.replace(/\r\n/g, '\n').trim();
}

export function isLikelyUrl(text: string): boolean {
  const value = text.trim();
  if (/^https?:\/\/\S+$/i.test(value)) return true;
  if (/^www\.[^\s]+\.[^\s]+$/i.test(value)) return true;
  return /^[a-z0-9.-]+\.[a-z]{2,}(?:[/?#:]\S*)?$/i.test(value);
}

export function isLikelyPassword(text: string): boolean {
  const value = text.trim();
  if (!value) return false;
  if (isLikelyUrl(value) || /^\S+@\S+\.\S+$/.test(value)) return false;

  const len = value.length;

  if (/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value)) return true;

  if (len >= 32 && /^[A-Za-z0-9+/=_-]+$/.test(value)) return true;

  if (len < 8 || len > 128) return false;
  if (/\s/.test(value)) return false;
  const groups = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/].filter((rule) => rule.test(value)).length;
  return groups >= 3 || (len >= 12 && groups >= 2);
}

export function isRecordableClipboardText(text: string): boolean {
  return Boolean(text) && !isLikelyPassword(text);
}

export function matchesClipboardFilter(item: ClipboardHistoryItem, filter: ClipboardHistoryFilter): boolean {
  if (filter === 'all') return true;
  const isUrl = isLikelyUrl(item.text);
  if (filter === 'url') return isUrl;
  return !isUrl && !isLikelyPassword(item.text);
}

export function sanitizeHistory(data: unknown, historyLimit: number): ClipboardHistoryItem[] {
  if (!Array.isArray(data)) return [];
  return data
    .map((item) => {
      const row = item as Partial<ClipboardHistoryItem>;
      const text = typeof row.text === 'string' ? normalizeClipboardText(row.text) : '';
      if (!isRecordableClipboardText(text)) return null;
      const createdAt = typeof row.createdAt === 'number' && Number.isFinite(row.createdAt) ? row.createdAt : Date.now();
      const id = typeof row.id === 'number' && Number.isFinite(row.id) ? row.id : createdAt;
      return { id, text, createdAt };
    })
    .filter((item): item is ClipboardHistoryItem => Boolean(item))
    .slice(0, historyLimit);
}

export function persistHistory(items: ClipboardHistoryItem[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // noop
  }
  window.api.storeWrite(STORE_KEY, items).catch(() => { });
}

export function getPreviewText(text: string): string {
  const oneLine = text.replace(/\s+/g, ' ').trim();
  if (oneLine.length <= 72) return oneLine;
  return `${oneLine.slice(0, 72)}…`;
}

export function isSameLocalDay(left: Date, right: Date): boolean {
  return left.getFullYear() === right.getFullYear()
    && left.getMonth() === right.getMonth()
    && left.getDate() === right.getDate();
}

export function isItemInCleanupRange(item: ClipboardHistoryItem, range: ClipboardCleanupRange, now: number): boolean {
  if (range === 'lastHour') return now - item.createdAt <= MS_PER_HOUR;
  if (range === 'today') return isSameLocalDay(new Date(item.createdAt), new Date(now));
  if (range === 'last7Days') return now - item.createdAt <= 7 * MS_PER_DAY;
  if (range === 'last30Days') return now - item.createdAt <= 30 * MS_PER_DAY;
  return now - item.createdAt > 30 * MS_PER_DAY;
}

export function getClipboardHistoryExportFileName(now: Date): string {
  const pad = (value: number): string => String(value).padStart(2, '0');
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `Capsule-clipboard-history-${date}-${time}.json`;
}

export function buildClipboardHistoryExport(items: ClipboardHistoryItem[], exportedAt: Date): string {
  return JSON.stringify({
    app: 'Capsule',
    type: 'clipboard-history',
    exportedAt: exportedAt.toISOString(),
    count: items.length,
    items: items.map((item) => ({
      id: item.id,
      text: item.text,
      createdAt: item.createdAt,
      createdAtText: new Date(item.createdAt).toISOString(),
    })),
  }, null, 2);
}

export function downloadTextFile(fileName: string, content: string): void {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
