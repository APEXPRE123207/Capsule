



import type { ReactNode, RefObject } from 'react';
import type { IIslandStore, SyncedLyricLine, SyncedLyricSyllable } from '../../../../../../store/types';


export type Translate = (key: string, options?: Record<string, unknown>) => string;


export type RgbColor = [number, number, number];


export interface LyricSliceLine {
  text: string;
  isCurrent: boolean;
  key: string;
}


export interface WaveLayer {
  ampRatio: number;
  freq: number;
  phase: number;
  speed: number;
  alpha: number;
}


export interface MarqueeLyricTextProps {
  children: ReactNode;
}


export interface KaraokeSyllableLineProps {
  syllables: SyncedLyricSyllable[];
  lineStartMs: number;
  posMs: number;
}


export interface WaveCanvasProps {
  color: RgbColor;
  playing: boolean;
}


export interface UseMarqueeOverflowReturn {
  outerRef: RefObject<HTMLDivElement | null>;
  innerRef: RefObject<HTMLSpanElement | null>;
  overflow: number;
}


export interface UseSongTabReturn {
  isMusicPlaying: boolean;
  isPlaying: boolean;
  mediaInfo: IIslandStore['mediaInfo'];
  syncedLyrics: SyncedLyricLine[] | null;
  lyricsLoading: boolean;
  coverImage: IIslandStore['coverImage'];
  dominantColor: RgbColor;
  weather: IIslandStore['weather'];
  countdown: IIslandStore['countdown'];
  currentPositionMs: number;
  now: Date;
  karaokeEnabled: boolean;
  timerRunning: boolean;
  timerMM: string;
  timerSS: string;
  dayName: string;
  hasLyrics: boolean | null;
  isIntro: boolean | null;
  lines: LyricSliceLine[];
  currentLine: SyncedLyricLine | null;
  hasSyllables: boolean;
  handlePlayPause: () => void;
  handlePrev: () => void;
  handleNext: () => void;
}
