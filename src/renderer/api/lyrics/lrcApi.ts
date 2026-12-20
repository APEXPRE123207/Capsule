



export type {
  LyricLine,
  LyricsFetchResult,
  TranslationLyricsResult,
  TranslationLyricsStatus,
} from './lrcs';
export {
  fetchLyricsFromLrclib,
  fetchLyricsFromNetease,
  fetchLyricsFromQQMusic,
  fetchLyricsFromKugou,
  fetchLyricsFromSodaMusic,
  fetchLyrics,
  fetchLyricsWithTranslation,
  getCurrentLyric,
  getNearbyLyrics,
} from './lrcs';
