

/**
 * @file index.ts
       
 */

import type { LocationInfo } from '../../api/weather/locationApi';
import type { WeatherApiConfig } from '../../api/weather/weatherApi';
import type { TranslationLyricsResult } from '../../api/lyrics/lrcApi';
import type { MusicProviderId } from '../../../shared/musicProviderAuth';

export type { WeatherApiConfig };

export type IslandState = 'idle' | 'hover' | 'expanded' | 'notification' | 'maxExpand' | 'lyrics' | 'lyricsTranslation' | 'guide' | 'login' | 'register' | 'resetPassword' | 'setPassword' | 'bindOAuth' | 'bindEmail' | 'payment' | 'announcement' | 'questionnaire' | 'questionnaire' | 'agentVoiceInput' | 'agent' | 'stt' | 'cli' | 'musicProvidersLogin' | 'fileTransfer';

export type AnimationSpeed = 'slow' | 'medium' | 'fast';

export type IslandShapeMode = 'notch' | 'pill';

export type HoverTab = 'time' | 'lyrics' | 'weather' | 'expand';

export type ExpandTab = 'hover' | 'overview' | 'song' | 'tools' | 'translation' | 'performanceMonitor' | 'agentUsage';

export type CliProvider = 'claude' | 'codex';

export type MaxExpandTab = 'song' | 'album' | 'urlFavorites' | 'localFileSearch' | 'clipboardHistory' | 'calculator' | 'toolbox' | 'settings';

export type LrcMode = 'off' | 'info' | 'lrc';

export interface LyricLine {
  text: string;
  is_current: boolean;
}

export interface SyncedLyricSyllable {

  start_offset_ms: number;

  duration_ms: number;

  text: string;
}

export interface SyncedLyricLine {
  time_ms: number;
  text: string;

  duration_ms?: number;

  syllables?: SyncedLyricSyllable[];

  instrumental?: boolean;
}

export interface MediaInfo {
  title: string;
  artist: string;
  album: string;
  duration_ms: number;
}

export type NowPlayingInfo = {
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
};

export interface LrcUpdateData {
  text: string | null;
  title: string;
  artist: string;
  position_ms?: number;
  duration_ms?: number;
  nearby_lyrics?: LyricLine[];
}

export interface MediaChangedData {
  title: string;
  artist: string;
  thumbnail?: string | null;
  duration_ms?: number;
}

export type PomodoroPhase = 'work' | 'shortBreak' | 'longBreak';

export interface CountdownConfig {
  targetDate: string;
  label: string;
  enabled: boolean;
}

export interface DayForecast {
  temperature: number;
  description: string;
  temperatureMax: number;
  temperatureMin: number;
  windSpeed: number;
  uvIndex: number;
  precipitationProbability: number;
  iconCode: number;
}

export interface WeatherData {
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
  uvIndex: number;
  forecast: [DayForecast, DayForecast];
  iconCode: number;
}

export type TimerState = 'idle' | 'running' | 'paused';

export interface TimerData {
  state: TimerState;
  remainingSeconds: number;
  inputHours: string;
  inputMinutes: string;
  inputSeconds: string;
}

export interface NotificationData {
  title: string;
  body: string;
  icon?: string;

  type?: 'default' | 'source-switch' | 'update-available' | 'update-downloading' | 'update-ready' | 'weather-alert-startup' | 'clipboard-url' | 'restart-required' | 'external-agent-active' | 'external-agent-stopped' | 'cli-session-detected';

  cliProvider?: CliProvider;

  agentName?: string;

  sourceAppId?: string;

  updateVersion?: string;

  updateSourceLabel?: string;

  weatherAlertTime?: string;

  startupUpdateSource?: 'cloudflare-r2' | 'esa-cdn' | 'tencent-cos' | 'aliyun-oss' | 'github';

  startupUpdateResolvedUrl?: string;

  urls?: string[];

  breakReminderItemId?: string;
}

export interface AiSkill {
  id: string;
  name: string;
  filePath: string;
  enabled: boolean;
}

export interface AiConfig {
  apiKey: string;
  endpoint: string;
  model: string;
  mcpEndpoint: string;
  systemPrompt: string;
  deepseekThinking: boolean;
  deepseekReasoningEffort: 'low' | 'medium' | 'high';
  contextLimit: 200_000 | 400_000 | 1_000_000;
  r1pxcAvatar: string;
  workspaces: string[];
  skills: AiSkill[];
  ollamaModel: string;
  ollamaBaseUrl: string;
  customApiModel: string;
  customApiMode: 'relay' | 'direct';
  sttOrbEnabled: boolean;
  orbColorA: string;
  orbColorB: string;
}

export interface AiToolCall {
  turn: number;
  tool: string;
  requestId?: string;
  purpose?: string;
  riskLevel?: string;
  durationMs?: number;
  pending?: boolean;
  arguments?: Record<string, unknown>;
  success?: boolean;
  error?: string;
  result?: unknown;
  authorizationRequired?: boolean;
  webAccessRequestId?: string;
  webAccessUrl?: string;
  webAccessResolved?: boolean;
  webAccessAllowed?: boolean;
  webAccessResolveError?: string;
}

export interface AiTodoItem {
  id: string;
  content: string;
  status: 'pending' | 'in_progress' | 'completed';
}

export interface AiTodoSnapshot {
  turn: number;
  items: AiTodoItem[];
}

export interface AiChatAttachment {
  name: string;
  size: number;
}

export interface AiChatMessage {
  role: 'user' | 'assistant';
  content: string;
  model?: string;
  traceId?: string;
  finalized?: boolean;
  thinkBlocks?: string[];
  thinkDurations?: number[];
  toolCalls?: AiToolCall[];
  todoSnapshots?: AiTodoSnapshot[];
  attachments?: AiChatAttachment[];
  quote?: string;
  tokenUsage?: {
    inputTokens: number;
    outputTokens: number;
    reasoningTokens: number;
    totalTokens: number;
    source: string;
  };
}

export interface AiChatSession {
  id: string;
  title: string;
  updatedAt: number;
  messages: AiChatMessage[];

  messagesLoaded?: boolean;
  replyStatus?: 'idle' | 'success' | 'failed';
}

export interface AiChatSwitchingView {

  sessionId: string;

  messages: AiChatMessage[];
}

export interface AiWebAccessPrompt {
  sessionId?: string;
  requestId: string;
  url: string;
  message: string;
  hostname?: string;
  siteName?: string;
  iconUrl?: string;
  domainPolicy?: 'ask' | 'allow' | 'deny';
}

// ============= Slice Interfaces =============

export type PaymentContext =
  | { type: 'pro' }
  | { type: 'recharge'; amountFen: number };

export interface SetPasswordContext {
  tempToken: string;
  suggestedUsername: string;
  email: string;
}

export interface BindOAuthContext {
  tempToken: string;
  username: string;
  email: string;
}

export interface BindEmailContext {
  tempToken: string;
  suggestedUsername: string;
}

export interface IslandSlice {
  state: IslandState;
  authReturnState: IslandState | null;

  hoverReturnLyrics: boolean;
  uiStateLocked: boolean;
  hoverTab: HoverTab;
  expandTab: ExpandTab;
  maxExpandTab: MaxExpandTab;
  maxExpandAppModeEnabled: boolean;

  maxExpandLauncherVisible: boolean;
  cliProvider: CliProvider;
  notification: NotificationData;
  sttText: string;
  agentPrompt: string;

  springAnimation: boolean;
  animationSpeed: AnimationSpeed;
  shapeMode: IslandShapeMode;
  setIdle: (force?: boolean) => void;
  setHover: () => void;
  setExpanded: () => void;
  setMaxExpand: () => void;
  setLogin: () => void;
  setRegister: () => void;
  paymentContext: PaymentContext;
  setPayment: (context?: PaymentContext) => void;
  setPasswordContext: SetPasswordContext;
  setSetPassword: (context: SetPasswordContext) => void;
  bindOAuthContext: BindOAuthContext;
  setBindOAuth: (context: BindOAuthContext) => void;
  bindEmailContext: BindEmailContext;
  setBindEmail: (context: BindEmailContext) => void;
  musicProviderLogin: MusicProviderId;
  setMusicProvidersLogin: (provider?: MusicProviderId) => void;
  setFileTransfer: () => void;
  returnFromAuth: () => void;
  setLyrics: () => void;
  setLyricsTranslation: () => void;
  setNotification: (data: NotificationData) => void;

  setGuide: () => void;
  setAnnouncement: () => void;
  setQuestionnaire: () => void;
  setAgentVoiceInput: () => void;
  setStt: (text?: string) => void;
  setAgent: (prompt?: string) => void;
  setCli: () => void;
  toggleUiStateLock: () => boolean;
  setHoverTab: (tab: HoverTab) => void;
  setExpandTab: (tab: ExpandTab) => void;
  setMaxExpandTab: (tab: MaxExpandTab) => void;
  showMaxExpandLauncher: () => void;
  setCliProvider: (provider: CliProvider) => void;
  setSpringAnimation: (enabled: boolean) => void;
  setAnimationSpeed: (speed: AnimationSpeed) => void;
  setShapeMode: (mode: IslandShapeMode) => void;
}

export interface WeatherSlice {
  weather: WeatherData;
  location: LocationInfo | null;

  refreshLocation: (forceRefresh?: boolean) => Promise<LocationInfo | null>;
  setWeather: (data: WeatherData) => void;
  fetchWeatherData: (config?: WeatherApiConfig, forceRefresh?: boolean) => Promise<void>;
}

export interface TimerSlice {
  countdown: CountdownConfig;
  timerData: TimerData;
  setCountdown: (config: Partial<CountdownConfig>) => void;
  setTimerData: (data: Partial<TimerData>) => void;
}

export interface NotificationSlice {
  notification: NotificationData;
}

export interface MediaSlice {
  isMusicPlaying: boolean;
  isPlaying: boolean;
  lrcMode: LrcMode;
  currentDurationMs: number;
  currentPositionMs: number;
  currentLyricText: string | null;
  mediaInfo: MediaInfo;
  nearbyLyrics: LyricLine[];
  coverImage: string | null;
  dominantColor: [number, number, number];
  syncedLyrics: SyncedLyricLine[] | null;
  translationLyrics: TranslationLyricsResult | null;
  lyricsLoading: boolean;
  updateLrcData: (data: LrcUpdateData | null) => void;
  onMediaChanged: (data: MediaChangedData) => void;
  setPlaybackState: (isPlaying: boolean) => void;
  setLrcMode: (mode: LrcMode) => void;
  updateProgress: (position_ms: number) => void;
  setCoverImage: (cover: string | null) => void;
  setDominantColor: (color: [number, number, number]) => void;
  handleNowPlayingUpdate: (info: NowPlayingInfo | null) => void;
  setSyncedLyrics: (lyrics: SyncedLyricLine[] | null) => void;
  setTranslationLyrics: (translation: TranslationLyricsResult | null) => void;
  setLyricsLoading: (loading: boolean) => void;
}

export interface AiSlice {
  aiConfig: AiConfig;
  setAiConfig: (config: Partial<AiConfig>) => void;

  aiChatReady: boolean;
  aiChatLoading: boolean;
  aiChatStorageError: boolean;
  ensureAiChatReady: () => Promise<void>;
  releaseAiChatBodies: () => void;
  retainAiChatSession: (sessionId: string, retained: boolean) => void;
  flushAiChatStorage: () => Promise<void>;
  aiChatSessions: AiChatSession[];
  activeAiChatSessionId: string;
  aiChatMessages: AiChatMessage[];

  aiChatSwitchingView: AiChatSwitchingView | null;
  aiChatStreaming: boolean;
  createNewAiChatSession: () => Promise<void>;
  switchAiChatSession: (sessionId: string) => Promise<void>;
  deleteAiChatSession: (sessionId: string) => Promise<void>;
  setAiChatStreaming: (streaming: boolean) => void;
  setAiChatSessionMessages: (sessionId: string, messages: AiChatMessage[]) => void;
  markAiChatSessionReplyFinished: (sessionId: string, finishedAt?: number) => void;
  setAiChatMessageThinkDuration: (messageIndex: number, thinkIndex: number, seconds: number) => void;
  setAiChatMessages: (messages: AiChatMessage[]) => void;
  clearAiChatMessages: () => void;
  aiWebAccessPrompt: AiWebAccessPrompt | null;
  setAiWebAccessPrompt: (prompt: AiWebAccessPrompt | null) => void;
  aiWebAccessResolveError: string;
  setAiWebAccessResolveError: (message: string) => void;
}

export interface PomodoroSlice {
  pomodoroPhase: PomodoroPhase;
  pomodoroRemaining: number;
  pomodoroRunning: boolean;
  pomodoroCompletedCount: number;
  setPomodoroPhase: (phase: PomodoroPhase) => void;
  setPomodoroRemaining: (remaining: number) => void;
  setPomodoroRunning: (running: boolean) => void;
  setPomodoroCompletedCount: (count: number) => void;
}

export type IIslandStore = IslandSlice & WeatherSlice & TimerSlice & MediaSlice & AiSlice & PomodoroSlice;
