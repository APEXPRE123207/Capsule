



export interface LyricLine {
  time_ms: number;
  text: string;

  instrumental?: boolean;
}

export type TranslationLyricsStatus = 'available' | 'not-provided' | 'not-fetched' | 'unsupported';

export interface TranslationLyricsResult {
  status: TranslationLyricsStatus;
  lines: LyricLine[] | null;
}

export interface LyricsFetchResult {
  lyrics: LyricLine[];
  translation: TranslationLyricsResult;
}
