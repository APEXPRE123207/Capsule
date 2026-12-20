

import type { ChangeEvent, DragEvent, MouseEvent, RefObject, WheelEvent } from 'react';

/**
 * @file albumTypes.ts
       
 */

export type AlbumSortMode = 'addedDesc' | 'addedAsc' | 'nameAsc' | 'nameDesc' | 'durationDesc' | 'durationAsc';
export type AlbumFilterMode = 'all' | 'image' | 'video';
export type AlbumGroupMode = 'none' | 'folder' | 'date';
export type AlbumMediaType = 'image' | 'video';

export interface AlbumItem {

  id: number;

  path: string;

  name: string;

  ext: string;

  mediaType: AlbumMediaType;

  addedAt: number;
}

export interface IslandBgMediaConfig {
  type: 'image' | 'video';
  source: string;
}

export interface AlbumMeta {

  thumbnailUrl?: string;

  dataUrl?: string;

  videoUrl?: string;

  width?: number;

  height?: number;

  durationSec?: number;

  videoCodec?: string;

  fps?: number;

  sizeBytes?: number;

  loading?: boolean;

  loadFailed?: boolean;

  exif?: AlbumExifData;
}

export interface AlbumExifData {

  make?: string;

  model?: string;

  dateTimeOriginal?: string;

  exposureTime?: string;

  fNumber?: number;

  iso?: number;

  focalLength?: number;
}

export interface AlbumViewerProps {

  viewer: UseAlbumViewerReturn;

  filteredCount: number;

  onBack: () => void;

  onOriginalZoom: () => void;

  onOpenInExplorer: (item: AlbumItem) => void;

  onSaveAs: (item: AlbumItem) => void;

  onSetAsIslandBackground: (item: AlbumItem) => void;
}

export interface AlbumGridItemProps {
  item: AlbumItem;
  meta: AlbumMeta | undefined;
  selected: boolean;
  selectMode: boolean;
  onToggleSelection: (id: number) => void;
  onOpen: (item: AlbumItem) => void;
  onRemove: (id: number) => void;
  onMouseEnter: (item: AlbumItem) => void;
  onMouseLeave: (item: AlbumItem) => void;
  gridVideoRefs: RefObject<Record<number, HTMLVideoElement | null>>;
}

export interface AlbumGroup {
  key: string;
  title: string;
  subtitle?: string;
  items: AlbumItem[];
}

export interface AlbumOverviewProps {
  totalCount: number;
  filteredCount: number;
  columns: number;
  groupMode: AlbumGroupMode;
  groupedItems: AlbumGroup[];
  metaCache: Record<number, AlbumMeta>;
  selectedIds: Set<number>;
  selectMode: boolean;
  onToggleSelection: (id: number) => void;
  onOpen: (item: AlbumItem) => void;
  onRemove: (id: number) => void;
  onMouseEnter: (item: AlbumItem) => void;
  onMouseLeave: (item: AlbumItem) => void;
  gridVideoRefs: RefObject<Record<number, HTMLVideoElement | null>>;
  onPickFiles: () => void;

  onVisibleItemsChange?: (items: AlbumItem[]) => void;
}

export interface AlbumHeaderProps {
  totalCount: number;
  sortMode: AlbumSortMode;
  filterMode: AlbumFilterMode;
  groupMode: AlbumGroupMode;
  columns: number;
  selectMode: boolean;
  filteredCount: number;
  onSortChange: (mode: string) => void;
  onFilterModeChange: (mode: AlbumFilterMode) => void;
  onGroupModeChange: (mode: AlbumGroupMode) => void;
  onColumnsChange: (delta: number) => void;
  onPickFiles: () => void;
  onToggleSelectMode: () => void;
}

export interface AlbumMetaPanelProps {
  activeItem: AlbumItem;
  activeMeta: AlbumMeta | undefined;
  onSetAsIslandBackground: (item: AlbumItem) => void;
}

export interface AlbumSelectionBarProps {
  selectMode: boolean;
  selectedCount: number;
  filteredCount: number;
  allVisibleSelected: boolean;
  onSelectAllVisible: () => void;
  onClearSelection: () => void;
  onRemoveSelected: () => void;
  onToggleSelectMode: () => void;
}

export interface UseAlbumGridConfigReturn {
  columns: number;
  setColumns: React.Dispatch<React.SetStateAction<number>>;
  sortMode: AlbumSortMode;
  setSortMode: React.Dispatch<React.SetStateAction<AlbumSortMode>>;
  filterMode: AlbumFilterMode;
  setFilterMode: React.Dispatch<React.SetStateAction<AlbumFilterMode>>;
  groupMode: AlbumGroupMode;
  setGroupMode: React.Dispatch<React.SetStateAction<AlbumGroupMode>>;
  sortedItems: AlbumItem[];
  filteredItems: AlbumItem[];
  groupedItems: Array<{ key: string; title: string; subtitle: string; items: AlbumItem[] }>;
  handleColumnsChange: (delta: number) => void;
  handleSortChange: (value: string) => void;
  handleFilterModeChange: (mode: AlbumFilterMode) => void;
  handleGroupModeChange: (mode: AlbumGroupMode) => void;
}

export interface UseAlbumViewerReturn {
  activeId: number | null;
  setActiveId: React.Dispatch<React.SetStateAction<number | null>>;
  zoom: number;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  pan: { x: number; y: number };
  setPan: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>;
  isPanning: boolean;
  viewerSlideDir: 'prev' | 'next';
  videoPlaying: boolean;
  videoMuted: boolean;
  videoVolume: number;
  videoCurrentTime: number;
  videoDuration: number;
  videoControlsCollapsed: boolean;
  viewerVideoRef: React.RefObject<HTMLVideoElement | null>;
  activeItem: AlbumItem | null;
  activeMeta: AlbumMeta | undefined;
  activeIsVideo: boolean;
  activeVideoUrl: string | null;
  navigateInViewer: (delta: number) => void;
  handleOpenItem: (item: AlbumItem) => void;
  handleViewerWheel: (event: WheelEvent<HTMLDivElement>) => void;
  handleViewerMouseDown: (event: MouseEvent<HTMLDivElement>) => void;
  handleViewerMouseMove: (event: MouseEvent<HTMLDivElement>) => void;
  handleViewerMouseUp: () => void;
  handleVideoLoadedMetadata: () => void;
  handleVideoTimeUpdate: () => void;
  handleToggleVideoPlay: () => void;
  handleVideoSeek: (event: ChangeEvent<HTMLInputElement>) => void;
  handleToggleVideoMute: () => void;
  handleVideoVolumeChange: (event: ChangeEvent<HTMLInputElement>) => void;
  handleToggleVideoControls: () => void;
  handleZoom: (delta: number) => void;
  handleResetZoom: () => void;
  handleVideoEnded: () => void;
}

export interface UseAlbumItemsReturn {
  items: AlbumItem[];
  setItems: React.Dispatch<React.SetStateAction<AlbumItem[]>>;
  loaded: boolean;
  mediaLoadReady: boolean;
  setVisibleItems: (items: AlbumItem[]) => void;
  setDurationScanEnabled: (enabled: boolean) => void;
  metaCache: Record<number, AlbumMeta>;
  statusMessage: string;
  setStatusMessage: React.Dispatch<React.SetStateAction<string>>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  gridVideoRefs: React.RefObject<Record<number, HTMLVideoElement | null>>;
  initColumns: number;
  initSortMode: AlbumSortMode;
  initGroupMode: AlbumGroupMode;
  loadExifIfNeeded: (item: AlbumItem) => void;
  loadFullImage: (item: AlbumItem) => void;
  releaseFullImage: () => void;
  handleAddFiles: (files: FileList | File[] | null) => void;
  handleRemove: (id: number) => void;
  handleRemoveSelected: (ids: Set<number>) => void;
  handleThumbMouseEnter: (item: AlbumItem) => void;
  handleThumbMouseLeave: (item: AlbumItem) => void;
  handleFileInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
  handlePickFiles: () => void;
}

export interface UseAlbumViewerActionsReturn {
  handleOpenInExplorer: (item: AlbumItem) => void;
  handleSaveAs: (item: AlbumItem) => void;
  handleSetAsIslandBackground: (item: AlbumItem) => void;
  handleOriginalZoom: () => void;
}

export interface UseAlbumSelectionReturn {
  selectedIds: Set<number>;
  setSelectedIds: React.Dispatch<React.SetStateAction<Set<number>>>;
  selectMode: boolean;
  selectedCount: number;
  visibleSelectedCount: number;
  allVisibleSelected: boolean;
  handleToggleItemSelection: (id: number) => void;
  handleSelectAllVisible: () => void;
  handleClearSelection: () => void;
  handleToggleSelectMode: () => void;
  handleRemoveSelectedItems: () => void;
}

export interface UseAlbumDragReturn {
  dragOverPage: boolean;
  handleDragOver: (event: DragEvent<HTMLDivElement>) => void;
  handleDragLeave: (event: DragEvent<HTMLDivElement>) => void;
  handleDrop: (event: DragEvent<HTMLDivElement>) => void;
}
