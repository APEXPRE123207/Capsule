



export type {
  MusicProviderAuthState,
  MusicProviderAuthStatus,
  MusicProviderId,
  MusicProviderQrCodeResult,
} from '../../shared/musicProviderAuth';
export type {
  QishuiBusinessApi,
  QishuiBusinessRequestOptions,
  QishuiBusinessStatus,
  QishuiLyricsResult,
  QishuiSong,
  QishuiSongsResult,
  QishuiSongUrlResult,
} from '../../shared/qishuiBusiness';


export interface NowPlayingInfo {
  title: string;
  artist: string;
  album: string;
  duration_ms: number;
  position_ms: number;

  positionTimestampMs?: number;
  playbackRate?: number;
  isPlaying: boolean;
  thumbnail?: string | null;
  canFastForward: boolean;
  canSkip: boolean;
  canLike: boolean;
  canChangeVolume: boolean;
  canSetOutput: boolean;
  deviceId?: string;
}


export interface MediaCommandResult {
  success: boolean;
  error: string | null;
}


export interface SmtcSourceInfo {
  sourceAppId: string;
  isPlaying: boolean;
  hasTitle: boolean;
  thumbnail: string | null;
}


export interface DetectSourceAppIdResult {
  ok: boolean;
  sources: SmtcSourceInfo[];
  message: string;
}


export interface SmtcTimeline {
  startTime: number;
  endTime: number;
  position: number;
  minSeekTime: number;
  maxSeekTime: number;

  sampledAtMs?: number;
}


export interface SmtcTimestampResult {
  isAvailable: boolean;
  playbackStatus: string;
  playbackRate?: number | null;
  sourceAppUserModelId?: string | null;
  timeline: SmtcTimeline | null;
}


export interface SourceSwitchRequestData {
  sourceAppId: string;
  title: string;
  artist: string;
}
