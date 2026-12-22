



import type { SyncedLyricLine } from '../../../../store/types';


export interface LyricsTranslationContentViewProps {

  currentPositionMs: number;

  lyricsLoading: boolean;

  isMusicPlaying: boolean;

  isPlaying: boolean;

  coverImage: string | null;

  dominantColor: [number, number, number];

  glowEnabled: boolean;

  clockText: string | null;

  clockEnabled: boolean;

  isIntro: boolean;

  mediaTitle: string;

  currentIdx: number;

  currentText: string;

  currentLine: SyncedLyricLine | null;

  hasSyllables: boolean;

  karaokeEnabled: boolean;

  translationText: string;
}
