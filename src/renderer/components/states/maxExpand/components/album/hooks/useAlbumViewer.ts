

/**
 * @file useAlbumViewer.ts
       
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, WheelEvent } from 'react';
import type { AlbumItem, AlbumMeta, UseAlbumViewerReturn } from '../types/albumTypes';
import { ZOOM_MAX, ZOOM_MIN, ZOOM_STEP } from '../config/albumConfig';

export function useAlbumViewer(
  items: AlbumItem[],
  filteredItems: AlbumItem[],
  metaCache: Record<number, AlbumMeta>,

  loadExifIfNeeded: (item: AlbumItem) => void,

  loadFullImage: (item: AlbumItem) => void,
): UseAlbumViewerReturn {
  const [activeId, setActiveId] = useState<number | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [viewerSlideDir, setViewerSlideDir] = useState<'prev' | 'next'>('next');
  const [videoPlaying, setVideoPlaying] = useState<boolean>(true);
  const [videoMuted, setVideoMuted] = useState<boolean>(true);
  const [videoVolume, setVideoVolume] = useState<number>(0.6);
  const [videoCurrentTime, setVideoCurrentTime] = useState<number>(0);
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [videoControlsCollapsed, setVideoControlsCollapsed] = useState<boolean>(false);
  const viewerVideoRef = useRef<HTMLVideoElement | null>(null);
  const panStartRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  const activeItem = useMemo(
    () => (activeId === null ? null : items.find((it) => it.id === activeId) ?? null),
    [activeId, items],
  );
  const activeMeta = activeItem ? metaCache[activeItem.id] : undefined;
  const activeIsVideo = activeItem?.mediaType === 'video';
  const activeVideoUrl = activeItem && activeIsVideo
    ? (activeMeta?.videoUrl || null)
    : null;

  useEffect(() => {
    if (activeId === null) return;
    const target = items.find((it) => it.id === activeId);
    if (!target || target.mediaType !== 'video') return;
    setVideoPlaying(true);
    setVideoMuted(true);
    setVideoVolume(0.6);
    setVideoCurrentTime(0);
    setVideoDuration(0);
    setVideoControlsCollapsed(false);
  }, [activeId, items]);

  useEffect(() => {
    if (activeId === null) return;
    const target = items.find((it) => it.id === activeId);
    if (!target) return;
    loadFullImage(target);
    loadExifIfNeeded(target);
  }, [activeId, items, loadExifIfNeeded, loadFullImage]);

  useEffect(() => {
    const el = viewerVideoRef.current;
    if (!el) return;
    el.muted = videoMuted;
  }, [videoMuted]);

  useEffect(() => {
    const el = viewerVideoRef.current;
    if (!el) return;
    el.volume = Math.max(0, Math.min(1, videoVolume));
  }, [videoVolume]);

  const navigateInViewer = useCallback((delta: number): void => {
    if (activeId === null || filteredItems.length === 0) return;
    const idx = filteredItems.findIndex((it) => it.id === activeId);
    if (idx < 0) return;
    const nextIdx = (idx + delta + filteredItems.length) % filteredItems.length;
    setViewerSlideDir(delta < 0 ? 'prev' : 'next');
    setActiveId(filteredItems[nextIdx].id);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [activeId, filteredItems]);

  useEffect(() => {
    if (activeId === null) return;
    const handler = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setActiveId(null);
        return;
      }
      if (event.key === 'ArrowLeft') {
        navigateInViewer(-1);
      } else if (event.key === 'ArrowRight') {
        navigateInViewer(1);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [activeId, navigateInViewer]);

  const handleOpenItem = (item: AlbumItem): void => {
    setViewerSlideDir('next');
    setActiveId(item.id);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleViewerWheel = (event: WheelEvent<HTMLDivElement>): void => {
    if (!activeItem || activeItem.mediaType !== 'image') return;
    event.stopPropagation();
    event.preventDefault();
    setZoom((prev) => {
      const next = event.deltaY > 0 ? prev - ZOOM_STEP : prev + ZOOM_STEP;
      return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Number(next.toFixed(3))));
    });
  };

  const handleViewerMouseDown = (event: React.MouseEvent<HTMLDivElement>): void => {
    if (!activeItem || activeItem.mediaType !== 'image') return;
    if (zoom <= 1) return;
    setIsPanning(true);
    panStartRef.current = { x: event.clientX, y: event.clientY, px: pan.x, py: pan.y };
  };

  const handleViewerMouseMove = (event: React.MouseEvent<HTMLDivElement>): void => {
    if (!isPanning || !panStartRef.current) return;
    const dx = event.clientX - panStartRef.current.x;
    const dy = event.clientY - panStartRef.current.y;
    setPan({ x: panStartRef.current.px + dx, y: panStartRef.current.py + dy });
  };

  const handleViewerMouseUp = (): void => {
    setIsPanning(false);
    panStartRef.current = null;
  };

  const handleVideoLoadedMetadata = (): void => {
    const el = viewerVideoRef.current;
    if (!el) return;
    setVideoDuration(Number.isFinite(el.duration) ? el.duration : 0);
    setVideoCurrentTime(Number.isFinite(el.currentTime) ? el.currentTime : 0);
    el.muted = videoMuted;
    el.volume = Math.max(0, Math.min(1, videoVolume));
    el.play().then(() => {
      setVideoPlaying(true);
    }).catch(() => {
      setVideoPlaying(false);
    });
  };

  const handleVideoTimeUpdate = (): void => {
    const el = viewerVideoRef.current;
    if (!el) return;
    setVideoCurrentTime(Number.isFinite(el.currentTime) ? el.currentTime : 0);
  };

  const handleToggleVideoPlay = (): void => {
    const el = viewerVideoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().then(() => {
        setVideoPlaying(true);
      }).catch(() => {
        setVideoPlaying(false);
      });
      return;
    }
    el.pause();
    setVideoPlaying(false);
  };

  const handleVideoSeek = (event: ChangeEvent<HTMLInputElement>): void => {
    const el = viewerVideoRef.current;
    if (!el) return;
    const next = Number(event.target.value);
    if (!Number.isFinite(next)) return;
    el.currentTime = next;
    setVideoCurrentTime(next);
  };

  const handleToggleVideoMute = (): void => {
    setVideoMuted((prev) => !prev);
  };

  const handleVideoVolumeChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const next = Number(event.target.value);
    if (!Number.isFinite(next)) return;
    const safe = Math.max(0, Math.min(1, next));
    setVideoVolume(safe);
    if (safe > 0 && videoMuted) {
      setVideoMuted(false);
    }
  };

  const handleToggleVideoControls = (): void => {
    setVideoControlsCollapsed((prev) => !prev);
  };

  const handleVideoEnded = (): void => {
    setVideoPlaying(false);
  };

  const handleZoom = (delta: number): void => {
    setZoom((prev) => {
      const next = prev + delta;
      return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Number(next.toFixed(3))));
    });
  };

  const handleResetZoom = (): void => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return {
    activeId,
    setActiveId,
    zoom,
    setZoom,
    pan,
    setPan,
    isPanning,
    viewerSlideDir,
    videoPlaying,
    videoMuted,
    videoVolume,
    videoCurrentTime,
    videoDuration,
    videoControlsCollapsed,
    viewerVideoRef,
    activeItem,
    activeMeta,
    activeIsVideo,
    activeVideoUrl,
    navigateInViewer,
    handleOpenItem,
    handleViewerWheel,
    handleViewerMouseDown,
    handleViewerMouseMove,
    handleViewerMouseUp,
    handleVideoLoadedMetadata,
    handleVideoTimeUpdate,
    handleToggleVideoPlay,
    handleVideoSeek,
    handleToggleVideoMute,
    handleVideoVolumeChange,
    handleToggleVideoControls,
    handleZoom,
    handleResetZoom,
    handleVideoEnded,
  };
}
