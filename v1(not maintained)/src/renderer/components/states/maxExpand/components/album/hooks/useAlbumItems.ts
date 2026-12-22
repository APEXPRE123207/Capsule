

/**
 * @file useAlbumItems.ts
       
 */

import { useCallback, useEffect, useRef, useState, type SetStateAction } from 'react';
import { AlbumThumbnailCache } from '../utils/albumThumbnailCache';
import { useTranslation } from 'react-i18next';
import probeVideo from '../../../../../../utils/media/videoProbe';
import type { AlbumItem, AlbumMeta, UseAlbumItemsReturn } from '../types/albumTypes';
import {
  COLUMNS_STORE_KEY,
  GROUP_MODE_STORE_KEY,
  LOCAL_STORAGE_KEY,
  MEDIA_LOAD_CONCURRENCY,
  MEDIA_LOAD_DELAY_MS,
  SORT_STORE_KEY,
  STORE_KEY,
  SUPPORTED_EXTS,
} from '../config/albumConfig';
import type { AlbumGroupMode, AlbumSortMode } from '../types/albumTypes';
import {
  clampColumns,
  estimateBytesFromDataUrl,
  getMediaTypeByExt,
  guessVideoCodecByExt,
  parseJpegExif,
  persistAlbumItems,
  revokeBlobUrl,
  sanitizeAlbumItems,
} from '../utils/albumUtils';

export function useAlbumItems(): UseAlbumItemsReturn {
  const { t } = useTranslation();
  const [items, setItems] = useState<AlbumItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [mediaLoadReady, setMediaLoadReady] = useState(false);
  const [metaCache, setMetaCacheState] = useState<Record<number, AlbumMeta>>({});
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [initColumns, setInitColumns] = useState<number>(5);
  const [initSortMode, setInitSortMode] = useState<AlbumSortMode>('addedDesc');
  const [initGroupMode, setInitGroupMode] = useState<AlbumGroupMode>('none');
  const [requestedItems, setRequestedItems] = useState<AlbumItem[]>([]);
  const [durationScanEnabled, setDurationScanEnabled] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => typeof document === 'undefined' || document.visibilityState !== 'hidden');
  const metaCacheRef = useRef<Record<number, AlbumMeta>>(metaCache);
  const requestedItemsRef = useRef<AlbumItem[]>([]);
  const visibleIdsRef = useRef(new Set<number>());
  const durationScanRef = useRef(false);
  const mediaReadyRef = useRef(false);
  const deferredThumbnailsRef = useRef(new Set<number>());
  const thumbnailCacheRef = useRef(new AlbumThumbnailCache());
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const gridVideoRefs = useRef<Record<number, HTMLVideoElement | null>>({});
  const metaLoadingRef = useRef<Set<number>>(new Set());
  const fullImageLoadingRef = useRef<Set<number>>(new Set());
  const requestedFullImageIdRef = useRef<number | null>(null);
  const fullImageProbeRef = useRef<HTMLImageElement | null>(null);
  const exifLoadingRef = useRef<Set<number>>(new Set());
  const mediaActiveCountRef = useRef(0);
  const drainMediaQueueRef = useRef<() => void>(() => { });
  const itemsRef = useRef(items);
  const itemIdsRef = useRef(new Set(items.map((item) => item.id)));
  const lifetimeRef = useRef(0);
  const mountedRef = useRef(false);
  const videoRequestsRef = useRef(new Map<number, AbortController>());
  const persistenceRef = useRef<Promise<void>>(Promise.resolve());

  const setMetaCache = useCallback((update: SetStateAction<Record<number, AlbumMeta>>): void => {
    const next = typeof update === 'function' ? update(metaCacheRef.current) : update;
    metaCacheRef.current = next;
    setMetaCacheState(next);
  }, []);
  const setVisibleItems = useCallback((next: AlbumItem[]): void => {
    requestedItemsRef.current = next;
    visibleIdsRef.current = new Set(next.map((item) => item.id));
    deferredThumbnailsRef.current.forEach((id) => { if (!visibleIdsRef.current.has(id)) deferredThumbnailsRef.current.delete(id); });
    thumbnailCacheRef.current.touch(visibleIdsRef.current);
    setRequestedItems((previous) => previous.length === next.length && previous.every((item, index) => item.id === next[index].id) ? previous : next);
  }, []);
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const update = (): void => setPageVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  useEffect(() => { itemsRef.current = items; itemIdsRef.current = new Set(items.map((item) => item.id)); }, [items]);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      lifetimeRef.current += 1;
      requestedItemsRef.current = [];
      visibleIdsRef.current.clear();
      videoRequestsRef.current.forEach((controller) => controller.abort());
      videoRequestsRef.current.clear();
      requestedFullImageIdRef.current = null;
      const image = fullImageProbeRef.current;
      if (image) {
        image.onload = null;
        image.onerror = null;
        image.src = '';
        fullImageProbeRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      window.api.storeRead(STORE_KEY).catch(() => null),
      window.api.storeRead(COLUMNS_STORE_KEY).catch(() => null),
      window.api.storeRead(SORT_STORE_KEY).catch(() => null),
      window.api.storeRead(GROUP_MODE_STORE_KEY).catch(() => null),
    ]).then(([rawItems, rawColumns, rawSort, rawGroupMode]) => {
      if (cancelled) return;
      let parsed: AlbumItem[] = [];
      if (Array.isArray(rawItems) && rawItems.length > 0) {
        parsed = sanitizeAlbumItems(rawItems);
      } else {
        try {
          const local = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (local) parsed = sanitizeAlbumItems(JSON.parse(local) as unknown);
        } catch { /* noop */ }
      }
      setItems(parsed);
      setInitColumns(clampColumns(rawColumns));
      if (rawSort === 'addedDesc' || rawSort === 'addedAsc' || rawSort === 'nameAsc' || rawSort === 'nameDesc' || rawSort === 'durationDesc' || rawSort === 'durationAsc') {
        setInitSortMode(rawSort);
      }
      if (rawGroupMode === 'none' || rawGroupMode === 'folder' || rawGroupMode === 'date') {
        setInitGroupMode(rawGroupMode);
      }
      setLoaded(true);
    }).catch(() => {
      if (cancelled) return;
      setLoaded(true);
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setMediaLoadReady(true), MEDIA_LOAD_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    persistenceRef.current = persistAlbumItems(items);
  }, [items, loaded]);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(''), 2400);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  useEffect(() => {
    return () => {
      Object.values(metaCacheRef.current).forEach((meta) => { revokeBlobUrl(meta.videoUrl); revokeBlobUrl(meta.thumbnailUrl); });
    };
  }, []);

  const loadItemMeta = useCallback((item: AlbumItem): void => {
    if (metaLoadingRef.current.has(item.id)) return;
    const lifetime = lifetimeRef.current;
    const isCurrent = (): boolean => mountedRef.current && mediaReadyRef.current && lifetimeRef.current === lifetime
      && itemIdsRef.current.has(item.id)
      && (visibleIdsRef.current.has(item.id) || (durationScanRef.current && item.mediaType === 'video'));
    metaLoadingRef.current.add(item.id);
    setMetaCache((prev) => ({ ...prev, [item.id]: { ...prev[item.id], loading: true } }));
    if (item.mediaType === 'video') {
      const controller = new AbortController();
      videoRequestsRef.current.set(item.id, controller);
      persistenceRef.current.then(() => {
        if (!isCurrent() || controller.signal.aborted) return null;
        return window.api.getAlbumMediaInfo(item.path);
      }).then(async (info) => {
        if (!isCurrent() || controller.signal.aborted) return;
        if (!info) throw new Error('video metadata unavailable');
        const metadata = await probeVideo(info.url, controller.signal);
        if (!isCurrent() || controller.signal.aborted) return;
        if (!metadata) throw new Error('video metadata probe failed');
        setMetaCache((prev) => ({
          ...prev,
          [item.id]: {
            ...prev[item.id],
            ...metadata,
            videoUrl: info.url,
            sizeBytes: info.sizeBytes,
            videoCodec: guessVideoCodecByExt(item.ext),
            loading: false,
            loadFailed: false,
          },
        }));
      }).catch(() => {
        if (!isCurrent() || controller.signal.aborted) return;
        setMetaCache((prev) => ({
          ...prev,
          [item.id]: { ...prev[item.id], loading: false, loadFailed: true },
        }));
      }).finally(() => {
        if (mountedRef.current && controller.signal.aborted && metaCacheRef.current[item.id]) {
          setMetaCache((prev) => ({ ...prev, [item.id]: { ...prev[item.id], loading: false } }));
        }
        videoRequestsRef.current.delete(item.id);
        metaLoadingRef.current.delete(item.id);
        mediaActiveCountRef.current = Math.max(0, mediaActiveCountRef.current - 1);
        if (mountedRef.current) drainMediaQueueRef.current();
      });
      return;
    }
    window.api.loadAlbumThumbnail(item.path).then((thumbnailUrl) => {
      if (!isCurrent()) return;
      if (!thumbnailUrl) {
        setMetaCache((prev) => ({ ...prev, [item.id]: { ...prev[item.id], loading: false, loadFailed: true } }));
        return;
      }
      const evicted = thumbnailCacheRef.current.put(item.id, thumbnailUrl, visibleIdsRef.current);
      setMetaCache((prev) => {
        const next = { ...prev, [item.id]: { ...prev[item.id], thumbnailUrl, loading: false, loadFailed: false } };
        evicted.forEach((id) => {
          if (visibleIdsRef.current.has(id)) deferredThumbnailsRef.current.add(id);
          revokeBlobUrl(next[id]?.thumbnailUrl);
          next[id] = { ...next[id], thumbnailUrl: undefined };
        });
        return next;
      });
    }).catch(() => {
      if (!isCurrent()) return;
      setMetaCache((prev) => ({ ...prev, [item.id]: { ...prev[item.id], loading: false, loadFailed: true } }));
    }).finally(() => {
      if (mountedRef.current && !isCurrent() && metaCacheRef.current[item.id]) {
        setMetaCache((prev) => ({ ...prev, [item.id]: { ...prev[item.id], loading: false } }));
      }
      metaLoadingRef.current.delete(item.id);
      mediaActiveCountRef.current = Math.max(0, mediaActiveCountRef.current - 1);
      if (mountedRef.current) drainMediaQueueRef.current();
    });
  }, []);

  const loadFullImage = useCallback((item: AlbumItem): void => {
    if (item.mediaType !== 'image') return;
    requestedFullImageIdRef.current = item.id;
    if (metaCacheRef.current[item.id]?.dataUrl || fullImageLoadingRef.current.has(item.id)) return;
    fullImageLoadingRef.current.add(item.id);
    setMetaCache((prev) => ({
      ...prev,
      [item.id]: { ...prev[item.id], loading: true, loadFailed: false },
    }));
    window.api.loadWallpaperFile(item.path).then(async (dataUrl) => {
      if (!dataUrl || requestedFullImageIdRef.current !== item.id) return;
      let sizeBytes: number | undefined;
      if (dataUrl.startsWith('data:')) {
        sizeBytes = estimateBytesFromDataUrl(dataUrl);
      } else {
        try {

          const response = await fetch(dataUrl, { method: 'HEAD' });
          const contentLength = response.headers.get('content-length');
          const length = Number(contentLength);
          if (response.ok && contentLength?.trim() && Number.isSafeInteger(length) && length >= 0) {
            sizeBytes = length;
          }
        } catch {

        }
      }
      if (requestedFullImageIdRef.current !== item.id) return;
      const probe = new Image();
      fullImageProbeRef.current = probe;
      const commit = (width?: number, height?: number): void => {
        probe.onload = null;
        probe.onerror = null;
        probe.src = '';
        if (fullImageProbeRef.current === probe) fullImageProbeRef.current = null;
        if (requestedFullImageIdRef.current !== item.id) return;
        setMetaCache((prev) => {
          const next = Object.fromEntries(
            Object.entries(prev).map(([id, meta]) => [id, id === String(item.id) ? meta : { ...meta, dataUrl: undefined }]),
          ) as Record<number, AlbumMeta>;
          next[item.id] = {
            ...next[item.id],
            dataUrl,
            sizeBytes,
            width,
            height,
            loading: false,
            loadFailed: false,
          };
          return next;
        });
      };
      probe.onload = () => commit(probe.naturalWidth, probe.naturalHeight);
      probe.onerror = () => commit();
      probe.src = dataUrl;
    }).catch(() => {
      if (requestedFullImageIdRef.current !== item.id) return;
      setMetaCache((prev) => ({
        ...prev,
        [item.id]: { ...prev[item.id], loading: false, loadFailed: true },
      }));
    }).finally(() => {
      fullImageLoadingRef.current.delete(item.id);
    });
  }, []);

  const releaseFullImage = useCallback((): void => {
    requestedFullImageIdRef.current = null;
    const image = fullImageProbeRef.current;
    if (image) {
      image.onload = null;
      image.onerror = null;
      image.src = '';
      fullImageProbeRef.current = null;
    }
    if (!mountedRef.current) return;
    setMetaCache((prev) => {
      if (!Object.values(prev).some((meta) => meta.dataUrl)) return prev;
      return Object.fromEntries(Object.entries(prev).map(([id, meta]) => [id, { ...meta, dataUrl: undefined }]));
    });
  }, []);

  const drainMediaQueue = useCallback((): void => {
    const needsMeta = (item: AlbumItem): boolean => {
      if (deferredThumbnailsRef.current.has(item.id) || metaLoadingRef.current.has(item.id) || !itemIdsRef.current.has(item.id)) return false;
      const meta = metaCacheRef.current[item.id];
      return !meta?.loadFailed && !(item.mediaType === 'video' ? meta?.videoUrl : meta?.thumbnailUrl);
    };
    while (mountedRef.current && mediaReadyRef.current && mediaActiveCountRef.current < MEDIA_LOAD_CONCURRENCY) {
      const next = requestedItemsRef.current.find(needsMeta)
        ?? (durationScanRef.current ? itemsRef.current.find((item) => item.mediaType === 'video' && needsMeta(item)) : undefined);
      if (!next) break;
      mediaActiveCountRef.current += 1;
      loadItemMeta(next);
    }
  }, [loadItemMeta]);

  useEffect(() => { drainMediaQueueRef.current = drainMediaQueue; }, [drainMediaQueue]);

  useEffect(() => {
    durationScanRef.current = durationScanEnabled;
    mediaReadyRef.current = loaded && mediaLoadReady && pageVisible;
    videoRequestsRef.current.forEach((controller, id) => {
      if (!pageVisible || (!visibleIdsRef.current.has(id) && !durationScanEnabled)) controller.abort();
    });
    drainMediaQueue();
  }, [items, requestedItems, durationScanEnabled, loaded, mediaLoadReady, pageVisible, drainMediaQueue]);

  const loadExifIfNeeded = useCallback((item: AlbumItem): void => {
    if (item.mediaType !== 'image') return;
    if (item.ext !== 'jpg' && item.ext !== 'jpeg') return;
    if (exifLoadingRef.current.has(item.id)) return;
    if (metaCache[item.id]?.exif) return;
    exifLoadingRef.current.add(item.id);
    window.api.readLocalFileAsBuffer(item.path).then((buf) => {
      if (!buf) return;
      const exif = parseJpegExif(buf);
      if (exif) {
        setMetaCache((prev) => ({ ...prev, [item.id]: { ...prev[item.id], exif } }));
      }
    }).catch(() => { }).finally(() => {
      exifLoadingRef.current.delete(item.id);
    });
  }, [metaCache]);

  const handleAddFiles = useCallback((files: FileList | File[] | null): void => {
    if (!files) return;
    const list = Array.from(files);
    if (list.length === 0) return;
    const additions: AlbumItem[] = [];
    let missingPathCount = 0;
    list.forEach((file) => {
      const path = window.api?.getPathForFile?.(file) || (file as File & { path?: string }).path || '';
      if (!path) {
        missingPathCount += 1;
        return;
      }
      const dotIdx = path.lastIndexOf('.');
      const ext = (dotIdx >= 0 ? path.slice(dotIdx + 1) : '').toLowerCase();
      if (!ext || !SUPPORTED_EXTS.includes(ext)) return;
      const mediaType = getMediaTypeByExt(ext);
      if (!mediaType) return;
      const sepIdx = Math.max(path.lastIndexOf('\\'), path.lastIndexOf('/'));
      const name = sepIdx >= 0 ? path.slice(sepIdx + 1) : path;
      const addedAt = Date.now() + additions.length;
      additions.push({ id: addedAt, path, name, ext, mediaType, addedAt });
    });
    if (additions.length === 0) {
      if (missingPathCount === list.length) {
        setStatusMessage('Could not read file path (try clicking Add Media again)');
      } else {
        setStatusMessage(t('albumTab.status.unsupportedOnly'));
      }
      return;
    }
    setItems((prev) => {
      const existing = new Set(prev.map((it) => it.path.toLowerCase()));
      const filtered = additions.filter((it) => !existing.has(it.path.toLowerCase()));
      if (filtered.length === 0) {
        setStatusMessage(t('albumTab.status.allDuplicated'));
        return prev;
      }
      setStatusMessage(t('albumTab.status.added', { count: filtered.length }));
      return [...filtered, ...prev];
    });
  }, [t]);

  const handleRemove = useCallback((id: number): void => {
    itemsRef.current = itemsRef.current.filter((item) => item.id !== id);
    itemIdsRef.current.delete(id);
    videoRequestsRef.current.get(id)?.abort();
    thumbnailCacheRef.current.remove(id);
    if (requestedFullImageIdRef.current === id) requestedFullImageIdRef.current = null;
    setItems((prev) => prev.filter((it) => it.id !== id));
    setMetaCache((prev) => {
      const next = { ...prev };
      revokeBlobUrl(next[id]?.videoUrl);
      revokeBlobUrl(next[id]?.thumbnailUrl);
      delete next[id];
      return next;
    });
  }, []);

  const handleRemoveSelected = useCallback((ids: Set<number>): void => {
    if (ids.size === 0) return;
    const idsToRemove = new Set(ids);
    itemsRef.current = itemsRef.current.filter((item) => !idsToRemove.has(item.id));
    idsToRemove.forEach((id) => { itemIdsRef.current.delete(id); videoRequestsRef.current.get(id)?.abort(); });
    if (requestedFullImageIdRef.current !== null && idsToRemove.has(requestedFullImageIdRef.current)) {
      requestedFullImageIdRef.current = null;
    }
    setItems((prev) => prev.filter((item) => !idsToRemove.has(item.id)));
    setMetaCache((prev) => {
      const next = { ...prev };
      idsToRemove.forEach((id) => {
        revokeBlobUrl(next[id]?.videoUrl);
        revokeBlobUrl(next[id]?.thumbnailUrl);
        thumbnailCacheRef.current.remove(id);
        delete next[id];
      });
      return next;
    });
    setStatusMessage(t('albumTab.status.removedSelected', { count: idsToRemove.size }));
  }, [t]);

  const handleThumbMouseEnter = useCallback((item: AlbumItem): void => {
    if (item.mediaType !== 'video') return;
    const el = gridVideoRefs.current[item.id];
    if (!el) return;
    el.play().catch(() => { });
  }, []);

  const handleThumbMouseLeave = useCallback((item: AlbumItem): void => {
    if (item.mediaType !== 'video') return;
    const el = gridVideoRefs.current[item.id];
    if (!el) return;
    el.pause();
    el.currentTime = 0;
  }, []);

  const handleFileInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>): void => {
    handleAddFiles(event.target.files);
    event.target.value = '';
  }, [handleAddFiles]);

  const handlePickFiles = useCallback((): void => {
    const select = async (): Promise<void> => {
      const files = await window.api.selectFiles();
      if (!files || files.length === 0) return;
      handleAddFiles(files);
    };
    // eslint-disable-next-line promise/prefer-await-to-then
    select().catch((error) => {
      console.error('[Album] selectFiles failed:', error);
      setStatusMessage(error instanceof Error ? error.message : 'Failed to open file picker');
    });
  }, [handleAddFiles]);

  return {
    items,
    setItems,
    loaded,
    mediaLoadReady,
    setVisibleItems,
    setDurationScanEnabled,
    metaCache,
    statusMessage,
    setStatusMessage,
    fileInputRef,
    gridVideoRefs,
    initColumns,
    initSortMode,
    initGroupMode,
    loadExifIfNeeded,
    loadFullImage,
    releaseFullImage,
    handleAddFiles,
    handleRemove,
    handleRemoveSelected,
    handleThumbMouseEnter,
    handleThumbMouseLeave,
    handleFileInputChange,
    handlePickFiles,
  };
}
