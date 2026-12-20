



import type { NowPlayingInfo } from '../../../../../../tauri/types/media';
import type { SmtcMediaMeta } from '../types';
import { extractDominantColor } from '../utils/smtcUtils';
import { runtime, dominantColorCache, notify } from './smtcStore';

let requestVersion = 0;


function buildMeta(
  info: NowPlayingInfo,
  coverImage: string | null,
  dominantColor: [number, number, number],
  sourceAppId: string,
): SmtcMediaMeta {
  return {
    title: info.title,
    artist: info.artist,
    album: info.album ?? '',
    coverImage,
    dominantColor,
    isPlaying: info.isPlaying,
    sourceAppId,
  };
}


async function resolveCover(thumbnail: string | null | undefined, hasThumbnail: boolean): Promise<[number, number, number]> {
  const newCover = hasThumbnail ? thumbnail ?? null : runtime.coverImage;
  runtime.coverImage = newCover;

  if (newCover) {
    const cached = dominantColorCache.get(newCover);
    if (cached) return cached;
    dominantColorCache.clear();
    const pending = extractDominantColor(newCover);
    dominantColorCache.set(newCover, pending);
    return pending;
  }
  dominantColorCache.clear();
  return [0, 0, 0];
}


async function resolveSourceAppId(): Promise<string> {
  if (runtime.sourceAppId) return runtime.sourceAppId;
  try {
    const result = await window.api.musicDetectSourceAppId();
    const sources = result?.sources ?? [];
    const active = sources.find((s) => s.isPlaying && s.hasTitle) ?? sources[0];
    if (active) return active.sourceAppId;
  } catch { /* ignore */ }
  return '';
}


export async function handleNowPlaying(info: NowPlayingInfo | null): Promise<void> {
  if (!runtime.initialized) return;
  const version = ++requestVersion;
  if (!info || !info.title) {
    runtime.status = 'no-media';
    runtime.meta = null;
    runtime.coverImage = null;
    runtime.dominantColor = [0, 0, 0];
    dominantColorCache.clear();
    notify();
    return;
  }

  const hasThumbnail = Object.prototype.hasOwnProperty.call(info, 'thumbnail');
  const color = await resolveCover(info.thumbnail, hasThumbnail);
  if (!runtime.initialized || requestVersion !== version) return;
  const sourceAppId = await resolveSourceAppId();
  if (!runtime.initialized || requestVersion !== version) return;
  runtime.dominantColor = color;
  runtime.sourceAppId = sourceAppId;

  runtime.meta = buildMeta(info, runtime.coverImage, runtime.dominantColor, runtime.sourceAppId);
  runtime.status = 'success';
  notify();
}


export function ensureInitialized(): void {
  if (runtime.initialized) return;
  runtime.initialized = true;

  const version = ++requestVersion;
  window.api.mediaCurrentInfoGet().then((info) => {
    if (!runtime.initialized || requestVersion !== version) return;
    return handleNowPlaying(info);
  }).catch(() => { });
  runtime.unsubscribe = window.api.onNowPlayingInfo(handleNowPlaying);
}


export function dispose(): void {
  if (!runtime.initialized) return;
  requestVersion += 1;
  runtime.initialized = false;
  runtime.unsubscribe?.();
  runtime.unsubscribe = null;
  runtime.status = 'loading';
  runtime.meta = null;
  runtime.coverImage = null;
  runtime.dominantColor = [0, 0, 0];
  runtime.sourceAppId = '';
  dominantColorCache.clear();
}
