



import type { ChangeEvent, KeyboardEvent, MouseEvent, RefObject } from 'react';
import type { MediaInfo, SyncedLyricLine } from '../../../../../../store/types';


export interface SongLyricBlock extends SyncedLyricLine {
  translation: string;
}


export interface SongData {
  mediaInfo: MediaInfo;
  coverImage: string | null;
  dominantColor: [number, number, number];
  isMusicPlaying: boolean;
  isPlaying: boolean;
  syncedLyrics: SyncedLyricLine[] | null;
  lyricsLoading: boolean;
  currentDurationMs: number;
  trackKey: string;
  blocks: SongLyricBlock[];
  positionMs: number;
  currentIndex: number;
  karaokeEnabled: boolean;
  canSeek: boolean;
  hasLyrics: boolean;
  showSkeleton: boolean;
  commitSeek: (targetMs: number) => void;
}


export interface SongLyricsScrollOptions {
  trackKey: string;
  syncedLyrics: SyncedLyricLine[] | null;
  currentIndex: number;
  blocks: SongLyricBlock[];
  hasLyrics: boolean;
  canSeek: boolean;
  currentDurationMs: number;
  commitSeek: (targetMs: number) => void;
}


export interface SongScrollContext {
  trackKey: string;
  lyrics: SyncedLyricLine[] | null;
  visible: boolean;
}


export interface SongLyricsScrollResult {
  lyricsRef: RefObject<HTMLDivElement | null>;
  handleBrowse: () => void;
  handleKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  handleSeek: (event: MouseEvent<HTMLButtonElement>) => void;
}


export interface SongMediaControls {
  handlePrev: () => void;
  handlePlayPause: () => void;
  handleNext: () => void;
}


export interface SongArtworkProps {
  song: Pick<SongData, 'mediaInfo' | 'coverImage' | 'trackKey'>;
}


export interface SongPlayerBarProps {
  song: Pick<SongData, 'trackKey' | 'canSeek' | 'currentDurationMs' | 'positionMs' | 'commitSeek' | 'isMusicPlaying' | 'isPlaying'>;
  controls: SongMediaControls;
}


export interface SongProgressOptions {
  trackKey: string;
  canSeek: boolean;
  currentDurationMs: number;
  positionMs: number;
  commitSeek: (targetMs: number) => void;
}


export interface SongProgressResult {
  sliderRef: RefObject<HTMLInputElement | null>;
  handlePreview: (event: ChangeEvent<HTMLInputElement>) => void;
  durationMs: number;
  displayPositionMs: number;
  progressPercent: number;
}


export interface SongVolumeResult {
  volume: number;
  isAvailable: boolean;
  handleVolumeChange: (event: ChangeEvent<HTMLInputElement>) => void;
}


export interface SongLyricsPanelProps {
  song: Pick<SongData, 'blocks' | 'currentIndex' | 'karaokeEnabled' | 'positionMs' | 'canSeek' | 'hasLyrics' | 'showSkeleton' | 'isMusicPlaying'>;
  scroll: Pick<SongLyricsScrollResult, 'lyricsRef' | 'handleBrowse' | 'handleSeek'>;
}
