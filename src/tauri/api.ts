

/**
 * @file api.ts
       
 */

import { TRAY_MENU_CHANNELS } from '../shared/trayMenu';
import subscribeCliStatus from './cliStatusSubscription';
import { desktop, getNativeFilePath, invokeBytes, onNativeDragEnter, onNativeDragPosition, selectNativeFiles } from './runtime';
import subscribeSettings from './settingsSubscription';
import type {
  Point,
  Bounds,
  IslandDisplayInfo,
  SearchLocalFilesOptions,
  SearchLocalFileResult,
  SaveTextFilePayload,
  SaveTextFileResult,
  ComputeFileHashResult,
  ExecuteAgentLocalToolRequest,
  ExecuteAgentLocalToolResult,
  OllamaChatRequest,
  ChatEvent,
  ChatStartResult,
  ChatAbortResult,
  CustomDirectChatRequest,
  NowPlayingInfo,
  MediaCommandResult,
  SmtcTimestampResult,
  DetectSourceAppIdResult,
  ImageCompressionStartPayload,
  ImageCompressionStartResult,
  ImageCompressionTask,
  SaveImageAsResult,
  ResolveShortcutResult,
  ExtractVideoTrackOptions,
  ExtractVideoTrackResult,
  PickVideoForExtractResult,
  NetFetchOptions,
  NetFetchResult,
  MailInboxResult,
  NavOrderPayload,
  SetWallpaperPayload,
  DownloadStartPayload,
  DownloadStartResult,
  DownloadTask,
  UpdaterCheckResult,
  UpdaterProgress,
  UpdaterDownloadedData,
  UpdaterAvailableData,
  UpdaterNotAvailableData,
  UpdaterStartupAutoCheckRequestData,
  ClipboardUrlsDetectedData,
  MusicProviderAuthStatus,
  MusicProviderId,
  MusicProviderQrCodeResult,
  QishuiBusinessRequestOptions,
  QishuiBusinessStatus,
  QishuiLyricsResult,
  QishuiSongsResult,
  QishuiSongUrlResult,
  ExternalAgentData,
  SourceSwitchRequestData,
  RunningProcessInfo,
  RunningWindowInfo,
  ClaudeCodeStatusSnapshot,
  CliDetailPage,
  ClaudeCodeHookMutationResult,
  CodexStatusSnapshot,
  CodexMonitorMutationResult,
  AgentUsageSnapshot,
  PerformanceSnapshot,
} from './types';
import type { TrayMenuAction, TrayMenuState } from '../shared/trayMenu';

const api = {

  enableMousePassthrough: (): void => {
    desktop.send('window:enable-mouse-passthrough');
  },

  disableMousePassthrough: (): void => {
    desktop.send('window:disable-mouse-passthrough');
  },

  beginWindowTransition: (id: number): void => {
    desktop.send('window:transition:begin', id);
  },

  completeWindowTransition: (id: number): void => {
    desktop.send('window:transition:complete', id);
  },

  expandWindow: (delayMs = 0): void => {
    desktop.send('window:expand', delayMs);
  },

  expandWindowNotification: (delayMs = 0): void => {
    desktop.send('window:expand-notification', delayMs);
  },

  expandWindowLyrics: (delayMs = 0): void => {
    desktop.send('window:expand-lyrics', delayMs);
  },

  expandWindowLyricsTranslation: (delayMs = 0): void => {
    desktop.send('window:expand-lyrics-translation', delayMs);
  },

  expandWindowFull: (delayMs = 0): void => {
    desktop.send('window:expand-full', delayMs);
  },

  expandWindowSettings: (delayMs = 0): void => {
    desktop.send('window:expand-settings', delayMs);
  },

  collapseWindow: (delayMs = 0): void => {
    desktop.send('window:collapse', delayMs);
  },

  moveWindowDelta: (dx: number, dy: number): void => {
    desktop.send('window:move-delta', dx, dy);
  },

  hideWindow: (): void => {
    desktop.send('window:hide');
  },

  getMousePosition: (): Promise<Point> => desktop.invoke('window:get-mouse-position'),

  getMouseWindowState: (): Promise<{ mousePosition: Point; bounds: Bounds } | null> => desktop.invoke('window:get-mouse-window-state'),

  getWindowBounds: (): Promise<Bounds> => desktop.invoke('window:get-bounds'),

  getIslandDisplays: (): Promise<IslandDisplayInfo[]> => desktop.invoke('window:island-displays:list'),

  getIslandDisplaySelection: (): Promise<string> => desktop.invoke('window:island-display:get'),

  setIslandDisplaySelection: (selection: string): Promise<boolean> => desktop.invoke('window:island-display:set', selection),

  getIslandPositionOffset: (): Promise<Point> => desktop.invoke('window:island-position:get'),

  setIslandPositionOffset: (offset: Point): Promise<boolean> => desktop.invoke('window:island-position:set', offset),

  onIslandPositionOffsetChanged: (callback: (offset: Point) => void): (() => void) => {
    const handler = (offset: Point) => {
      callback(offset);
    };
    desktop.on('window:island-position:changed', handler);
    return () => {
      desktop.off('window:island-position:changed', handler);
    };
  },

  quitApp: (): void => {
    desktop.send('app:quit');
  },

  restartApp: (): Promise<boolean> => desktop.invoke('app:restart'),

  openLogsFolder: (): Promise<boolean> => desktop.invoke('app:open-logs-folder'),

  pickFeedbackLogFile: (): Promise<string | null> => desktop.invoke('app:pick-feedback-log-file'),

  pickFeedbackScreenshotFile: (): Promise<string | null> => desktop.invoke('app:pick-feedback-screenshot-file'),

  pickLocalSearchDirectory: (): Promise<string | null> => desktop.invoke('app:pick-local-search-directory'),

  pickSkillFile: (): Promise<string | null> => desktop.invoke('app:pick-skill-file'),

  readTextFile: (filePath: string): Promise<string | null> => desktop.invoke('app:read-text-file', filePath),

  saveTextFile: (payload: SaveTextFilePayload): Promise<SaveTextFileResult> => desktop.invoke('app:save-text-file', payload),

  searchLocalFiles: (
    rootDir: string,
    keyword: string,
    options?: SearchLocalFilesOptions,
  ): Promise<SearchLocalFileResult[]> => desktop.invoke('app:search-local-files', rootDir, keyword, options),

  executeAgentLocalTool: (request: ExecuteAgentLocalToolRequest): Promise<ExecuteAgentLocalToolResult> => desktop.invoke('agent:local-tool:execute', request),

  ollamaPing: (baseUrl?: string): Promise<boolean> => desktop.invoke('ollama:ping', baseUrl),

  ollamaModels: (baseUrl?: string): Promise<string[]> => desktop.invoke('ollama:models', baseUrl),

  ollamaDetectBaseUrl: (): Promise<string | null> => desktop.invoke('ollama:detectBaseUrl'),

  ollamaChatStart: (
    sessionId: string,
    request: OllamaChatRequest,
  ): Promise<ChatStartResult> => desktop.invoke('ollama:chat:start', sessionId, request),

  ollamaChatAbort: (sessionId: string): Promise<ChatAbortResult> => desktop.invoke('ollama:chat:abort', sessionId),

  onOllamaChatEvent: (
    sessionId: string,
    callback: (event: ChatEvent) => void,
  ): (() => void) => {
    const channel = `ollama:chat:event:${sessionId}`;
    const handler = (
      data: ChatEvent,
    ): void => {
      callback(data);
    };
    desktop.on(channel, handler);
    return () => {
      desktop.off(channel, handler);
    };
  },

  customDirectChatStart: (
    sessionId: string,
    request: CustomDirectChatRequest,
  ): Promise<ChatStartResult> => desktop.invoke('customDirect:chat:start', sessionId, request),

  customDirectChatAbort: (sessionId: string): Promise<ChatAbortResult> => desktop.invoke('customDirect:chat:abort', sessionId),

  onCustomDirectChatEvent: (
    sessionId: string,
    callback: (event: ChatEvent) => void,
  ): (() => void) => {
    const channel = `customDirect:chat:event:${sessionId}`;
    const handler = (
      data: ChatEvent,
    ): void => {
      callback(data);
    };
    desktop.on(channel, handler);
    return () => {
      desktop.off(channel, handler);
    };
  },

  clearLogsCache: (): Promise<{ success: boolean; freedBytes: number }> => desktop.invoke('app:clear-logs-cache'),

  windowMinimize: (): void => {
    desktop.send('window:minimize');
  },

  windowMaximize: (): void => {
    desktop.send('window:maximize');
  },

  windowClose: (): void => {
    desktop.send('window:close');
  },

  openStandaloneWindow: (): Promise<boolean> => desktop.invoke('app:open-standalone-window'),

  closeStandaloneWindow: (): Promise<boolean> => desktop.invoke('app:close-standalone-window'),

  mediaPlayPause: (): Promise<void> => desktop.invoke('media:play-pause'),

  mediaNext: (): Promise<void> => desktop.invoke('media:next'),

  mediaPrev: (): Promise<void> => desktop.invoke('media:prev'),

  mediaSeek: (positionMs: number): Promise<MediaCommandResult | undefined> => desktop.invoke('media:seek', positionMs),

  mediaGetVolume: (): Promise<number> => desktop.invoke('media:get-volume'),

  mediaSetVolume: (volume: number): Promise<void> => desktop.invoke('media:set-volume', volume),

  mediaGetMuted: (): Promise<boolean | null> => desktop.invoke('media:get-muted'),

  mediaToggleMuted: (): Promise<boolean | null> => desktop.invoke('media:toggle-muted'),

  mediaCurrentInfoGet: (): Promise<NowPlayingInfo | null> => desktop.invoke('media:current-info:get'),

  onNowPlayingInfo: (callback: (info: NowPlayingInfo | null) => void): (() => void) => {
    const handler = (info: NowPlayingInfo | null) => {
      callback(info);
    };
    desktop.on('nowplaying:info', handler);

    return () => {
      desktop.off('nowplaying:info', handler);
    };
  },

  screenshot: (): Promise<Uint8Array | null> => invokeBytes('system:screenshot'),

  startRegionScreenshot: (): Promise<boolean> => desktop.invoke('system:screenshot:region:start'),

  openTaskManager: (): void => {
    desktop.send('system:open-task-manager');
  },

  getBrightness: (): Promise<number | null> => desktop.invoke('system:brightness:get'),

  setBrightness: (brightness: number): Promise<boolean> => desktop.invoke('system:brightness:set', brightness),

  getVolume: (): Promise<number | null> => desktop.invoke('system:volume:get'),

  setVolume: (volume: number): Promise<boolean> => desktop.invoke('system:volume:set', volume),

  getPerformanceSnapshot: (
    selection?: { cpu?: string; gpu?: string; disk?: string },
    includeHardwareOptions = true,
  ): Promise<PerformanceSnapshot> => desktop.invoke('system:performance-snapshot:get', selection, includeHardwareOptions),

  selectFiles: (): Promise<File[]> => selectNativeFiles(),

  getPathForFile: (file: File): string => getNativeFilePath(file),

  getFileIcon: (filePath: string): Promise<string | null> => desktop.invoke('app:get-file-icon', filePath),

  openFile: (filePath: string): Promise<boolean> => desktop.invoke('app:open-file', filePath),

  openInExplorer: (filePath: string): Promise<boolean> => desktop.invoke('app:open-in-explorer', filePath),

  startFileDrag: (filePaths: string[]): Promise<boolean> => desktop.invoke('app:start-file-drag', filePaths),

  onNativeDragEnter: (callback: (paths: string[]) => void): (() => void) => onNativeDragEnter(callback),

  onNativeDragPosition,

  pickFileForHash: (): Promise<string | null> => desktop.invoke('app:pick-file-for-hash'),

  computeFileHash: (filePath: string, algorithm: string): Promise<ComputeFileHashResult | null> => desktop.invoke('app:compute-file-hash', filePath, algorithm),

  imageCompressionPickImages: (): Promise<string[]> => desktop.invoke('image-compression:pick-images'),

  imageCompressionPickOutputDir: (): Promise<string | null> => desktop.invoke('image-compression:pick-output-dir'),

  imageCompressionStart: (payload: ImageCompressionStartPayload): Promise<ImageCompressionStartResult> => desktop.invoke('image-compression:start', payload),

  imageCompressionList: (): Promise<ImageCompressionTask[]> => desktop.invoke('image-compression:list'),

  imageCompressionRemove: (taskId: string): Promise<boolean> => desktop.invoke('image-compression:remove', taskId),

  onImageCompressionTaskUpdated: (callback: (task: ImageCompressionTask) => void): (() => void) => {
    const handler = (task: ImageCompressionTask): void => {
      callback(task);
    };
    desktop.on('image-compression:task-updated', handler);
    return () => {
      desktop.off('image-compression:task-updated', handler);
    };
  },

  saveImageAs: (sourcePath: string): Promise<SaveImageAsResult> => desktop.invoke('app:save-image-as', sourcePath),

  resolveShortcut: (lnkPath: string): Promise<ResolveShortcutResult | null> => desktop.invoke('app:resolve-shortcut', lnkPath),

  openImageDialog: (): Promise<string | null> => desktop.invoke('dialog:open-image'),

  openVideoDialog: (): Promise<string | null> => desktop.invoke('dialog:open-video'),

  openFontDialog: (): Promise<{ path: string; data: string; url?: string; ext: string; name: string } | null> => desktop.invoke('dialog:open-font'),

  readFontFile: (filePath: string): Promise<{ path: string; data: string; url?: string; ext: string; name: string } | null> => desktop.invoke('font:read-file', filePath),

  loadWallpaperFile: (filePath: string, preview?: boolean): Promise<string | null> => preview === true ? desktop.invoke('wallpaper:load-file', filePath, true) : desktop.invoke('wallpaper:load-file', filePath),

  loadAlbumThumbnail: (filePath: string): Promise<string | null> => desktop.invoke('album:load-thumbnail', filePath),

  getAlbumMediaInfo: (filePath: string): Promise<{ url: string; sizeBytes: number } | null> => desktop.invoke('album:media-info', filePath),

  clearWallpaperCache: (): Promise<void> => desktop.invoke('wallpaper:clear-cache'),

  setSystemDesktopWallpaper: (payload: SetWallpaperPayload): Promise<boolean> => desktop.invoke('wallpaper:system:set', payload),

  wallpaperVideoCover: (sourcePath: string): Promise<string | null> => desktop.invoke('wallpaper:video:cover', sourcePath),

  readLocalFileAsBuffer: (filePath: string): Promise<Uint8Array | null> => invokeBytes('wallpaper:read-file-buffer', filePath),

  pickVideoForExtract: (): Promise<PickVideoForExtractResult | null> => desktop.invoke('format-factory:pick-video'),

  extractVideoTrack: (options: ExtractVideoTrackOptions): Promise<ExtractVideoTrackResult> => desktop.invoke('format-factory:extract-track', options),

  netFetch: (url: string, options?: NetFetchOptions): Promise<NetFetchResult> => desktop.invoke('net:fetch', url, options),


  mailMessageGet: (config: Record<string, unknown>, uid: string, validity?: string): Promise<MailInboxResult> => desktop.invoke('mail:message:get', config, uid, validity),

  mailInboxList: (configOrLimit?: Record<string, unknown> | number, limit?: number): Promise<MailInboxResult> => desktop.invoke('mail:inbox:list', configOrLimit, limit),

  scheduleWakeup: (id: string, deadline: number | null): Promise<boolean> => desktop.invoke('runtime:schedule-wakeup', id, deadline),

  storeRead: (key: string, strict = false): Promise<unknown> => strict ? desktop.invoke('store:read', key, true) : desktop.invoke('store:read', key),

  storeWrite: (key: string, data: unknown): Promise<boolean> => desktop.invoke('store:write', key, data),

  storeCompareAndSwap: (key: string, expected: unknown, data: unknown): Promise<'updated' | 'conflict' | 'error'> => desktop.invoke('store:compare-and-swap', key, expected, data),

  setAlarmEnabled: (id: number, enabled: boolean): Promise<boolean> => desktop.invoke('alarm:set-enabled', id, enabled),

  hotkeyGet: (): Promise<string> => desktop.invoke('hotkey:get'),

  hotkeySet: (accelerator: string): Promise<boolean> => desktop.invoke('hotkey:set', accelerator),

  hotkeySuspend: (): Promise<boolean> => desktop.invoke('hotkey:suspend'),

  hotkeyResume: (): Promise<boolean> => desktop.invoke('hotkey:resume'),

  quitHotkeyGet: (): Promise<string> => desktop.invoke('quit-hotkey:get'),

  quitHotkeySet: (accelerator: string): Promise<boolean> => desktop.invoke('quit-hotkey:set', accelerator),

  screenshotHotkeyGet: (): Promise<string> => desktop.invoke('screenshot-hotkey:get'),

  screenshotHotkeySet: (accelerator: string): Promise<boolean> => desktop.invoke('screenshot-hotkey:set', accelerator),

  nextSongHotkeyGet: (): Promise<string> => desktop.invoke('next-song-hotkey:get'),

  nextSongHotkeySet: (accelerator: string): Promise<boolean> => desktop.invoke('next-song-hotkey:set', accelerator),

  playPauseSongHotkeyGet: (): Promise<string> => desktop.invoke('play-pause-song-hotkey:get'),

  playPauseSongHotkeySet: (accelerator: string): Promise<boolean> => desktop.invoke('play-pause-song-hotkey:set', accelerator),

  resetPositionHotkeyGet: (): Promise<string> => desktop.invoke('reset-position-hotkey:get'),

  resetPositionHotkeySet: (accelerator: string): Promise<boolean> => desktop.invoke('reset-position-hotkey:set', accelerator),

  toggleTrayHotkeyGet: (): Promise<string> => desktop.invoke('toggle-tray-hotkey:get'),

  toggleTrayHotkeySet: (accelerator: string): Promise<boolean> => desktop.invoke('toggle-tray-hotkey:set', accelerator),

  showSettingsWindowHotkeyGet: (): Promise<string> => desktop.invoke('show-settings-window-hotkey:get'),

  showSettingsWindowHotkeySet: (accelerator: string): Promise<boolean> => desktop.invoke('show-settings-window-hotkey:set', accelerator),

  openClipboardHistoryHotkeyGet: (): Promise<string> => desktop.invoke('open-clipboard-history-hotkey:get'),

  openClipboardHistoryHotkeySet: (accelerator: string): Promise<boolean> => desktop.invoke('open-clipboard-history-hotkey:set', accelerator),

  togglePassthroughHotkeyGet: (): Promise<string> => desktop.invoke('toggle-passthrough-hotkey:get'),

  togglePassthroughHotkeySet: (accelerator: string): Promise<boolean> => desktop.invoke('toggle-passthrough-hotkey:set', accelerator),

  toggleUiLockHotkeyGet: (): Promise<string> => desktop.invoke('toggle-ui-lock-hotkey:get'),

  toggleUiLockHotkeySet: (accelerator: string): Promise<boolean> => desktop.invoke('toggle-ui-lock-hotkey:set', accelerator),

  toggleShapeModeHotkeyGet: (): Promise<string> => desktop.invoke('toggle-shape-mode-hotkey:get'),

  toggleShapeModeHotkeySet: (accelerator: string): Promise<boolean> => desktop.invoke('toggle-shape-mode-hotkey:set', accelerator),

  agentVoiceInputHotkeyGet: (): Promise<string> => desktop.invoke('agent-voice-input-hotkey:get'),

  agentVoiceInputHotkeySet: (accelerator: string): Promise<boolean> => desktop.invoke('agent-voice-input-hotkey:set', accelerator),

  onAgentVoiceInputState: (callback: (active: boolean) => void): (() => void) => {
    const handler = (active: boolean): void => {
      callback(active);
    };
    desktop.on('agent-voice-input:state', handler);
    return () => {
      desktop.off('agent-voice-input:state', handler);
    };
  },

  cliGlowShow: (): Promise<boolean> => desktop.invoke('cli-glow:show'),

  cliGlowHide: (): Promise<boolean> => desktop.invoke('cli-glow:hide'),

  onPassthroughLockChanged: (callback: (locked: boolean) => void): (() => void) => {
    const handler = (locked: boolean): void => {
      callback(locked);
    };
    desktop.on('window:passthrough-lock-changed', handler);
    return () => {
      desktop.off('window:passthrough-lock-changed', handler);
    };
  },

  logWrite: (level: string, message: string): void => {
    desktop.send('log:write', level, message);
  },

  musicWhitelistGet: (): Promise<string[]> => desktop.invoke('music:whitelist:get'),

  musicWhitelistSet: (list: string[]): Promise<boolean> => desktop.invoke('music:whitelist:set', list),

  musicProviderAuthStatus: (provider: MusicProviderId): Promise<MusicProviderAuthStatus> => desktop.invoke('music-provider-auth:status', provider),

  musicProviderAuthCreateQr: (provider: MusicProviderId): Promise<MusicProviderQrCodeResult> => desktop.invoke('music-provider-auth:create-qr', provider),

  musicProviderAuthCheckQr: (provider: MusicProviderId, token: string): Promise<MusicProviderAuthStatus> => desktop.invoke('music-provider-auth:check-qr', provider, token),

  musicProviderAuthClear: (provider: MusicProviderId): Promise<MusicProviderAuthStatus> => desktop.invoke('music-provider-auth:clear', provider),

  qishuiStatus: (): Promise<QishuiBusinessStatus> => desktop.invoke('qishui:status'),

  qishuiSearch: (keyword: string, options?: QishuiBusinessRequestOptions): Promise<QishuiSongsResult> => desktop.invoke('qishui:search', keyword, options),

  qishuiFeed: (limit?: number): Promise<QishuiSongsResult> => desktop.invoke('qishui:feed', limit),

  qishuiPlaylists: (): Promise<Record<string, unknown>> => desktop.invoke('qishui:playlists'),

  qishuiPlaylistTracks: (id: string, options?: QishuiBusinessRequestOptions): Promise<Record<string, unknown>> => desktop.invoke('qishui:playlist-tracks', id, options),

  qishuiLyrics: (id: string): Promise<QishuiLyricsResult> => desktop.invoke('qishui:lyrics', id),

  qishuiSongUrl: (id: string, quality?: string): Promise<QishuiSongUrlResult> => desktop.invoke('qishui:song-url', id, quality),

  qishuiComments: (id: string, options?: QishuiBusinessRequestOptions): Promise<Record<string, unknown>> => desktop.invoke('qishui:comments', id, options),

  qishuiCreateComment: (id: string, content: string): Promise<Record<string, unknown>> => desktop.invoke('qishui:create-comment', id, content),

  qishuiCheckLiked: (ids: string[]): Promise<Record<string, unknown>> => desktop.invoke('qishui:check-liked', ids),

  qishuiLike: (id: string, liked: boolean): Promise<Record<string, unknown>> => desktop.invoke('qishui:like', id, liked),

  qishuiCollectPlaylist: (id: string, collected: boolean): Promise<Record<string, unknown>> => desktop.invoke('qishui:collect-playlist', id, collected),

  qishuiCollectAlbum: (id: string, collected: boolean): Promise<Record<string, unknown>> => desktop.invoke('qishui:collect-album', id, collected),

  qishuiAddSong: (playlistId: string, trackId: string): Promise<Record<string, unknown>> => desktop.invoke('qishui:add-song', playlistId, trackId),

  qishuiRecentPlay: (id: string): Promise<Record<string, unknown>> => desktop.invoke('qishui:recent-play', id),

  musicLyricsSourceGet: (): Promise<string> => desktop.invoke('music:lyrics-source:get'),

  musicLyricsSourceSet: (source: string): Promise<boolean> => desktop.invoke('music:lyrics-source:set', source),

  musicProviderModeGet: (): Promise<'guest' | 'logged-in'> => desktop.invoke('music:provider-mode:get'),

  musicProviderModeSet: (mode: 'guest' | 'logged-in'): Promise<boolean> => desktop.invoke('music:provider-mode:set', mode),

  musicLyricsEnabledGet: (): Promise<boolean> => desktop.invoke('music:lyrics-enabled:get'),

  musicLyricsEnabledSet: (enabled: boolean): Promise<boolean> => desktop.invoke('music:lyrics-enabled:set', enabled),

  musicLyricsTranslationEnabledGet: (): Promise<boolean> => desktop.invoke('music:lyrics-translation-enabled:get'),

  musicLyricsTranslationEnabledSet: (enabled: boolean): Promise<boolean> => desktop.invoke('music:lyrics-translation-enabled:set', enabled),

  musicLyricsKaraokeGet: (): Promise<boolean> => desktop.invoke('music:lyrics-karaoke:get'),

  musicLyricsKaraokeSet: (enabled: boolean): Promise<boolean> => desktop.invoke('music:lyrics-karaoke:set', enabled),

  musicLyricsClockGet: (): Promise<boolean> => desktop.invoke('music:lyrics-clock:get'),

  musicLyricsClockSet: (enabled: boolean): Promise<boolean> => desktop.invoke('music:lyrics-clock:set', enabled),

  musicLyricsCalibrateEnabledGet: (): Promise<boolean> => desktop.invoke('music:lyrics-calibrate-enabled:get'),

  musicLyricsCalibrateEnabledSet: (enabled: boolean): Promise<boolean> => desktop.invoke('music:lyrics-calibrate-enabled:set', enabled),

  musicLyricsCalibrateDelayGet: (): Promise<number> => desktop.invoke('music:lyrics-calibrate-delay:get'),

  musicLyricsCalibrateDelaySet: (delaySec: number): Promise<boolean> => desktop.invoke('music:lyrics-calibrate-delay:set', delaySec),

  musicSmtcUnsubscribeMsGet: (): Promise<number> => desktop.invoke('music:smtc-unsubscribe-ms:get'),

  musicSmtcUnsubscribeMsSet: (valueMs: number): Promise<boolean> => desktop.invoke('music:smtc-unsubscribe-ms:set', valueMs),

  musicDetectSourceAppId: (): Promise<DetectSourceAppIdResult> => desktop.invoke('music:detect-source-app-id'),

  smtcGetTimestamp: (): Promise<SmtcTimestampResult> => desktop.invoke('smtc:get-timestamp'),

  getRunningNonSystemProcesses: (): Promise<string[]> => desktop.invoke('system:running-processes:get'),

  getRunningNonSystemProcessesWithIcons: (): Promise<RunningProcessInfo[]> => desktop.invoke('system:running-processes:with-icons:get'),

  getOpenWindowsWithIcons: (): Promise<RunningWindowInfo[]> => desktop.invoke('system:open-windows:with-icons:get'),

  getFocusedWindow: (): Promise<RunningWindowInfo | null> => desktop.invoke('system:focused-window:get'),

  hideProcessListGet: (): Promise<string[]> => desktop.invoke('hide-process-list:get'),

  hideProcessListSet: (list: string[]): Promise<boolean> => desktop.invoke('hide-process-list:set', list),

  autoHideFullscreenWindowsGet: (): Promise<boolean> => desktop.invoke('hide-process-list:auto-hide-fullscreen:get'),

  autoHideFullscreenWindowsSet: (enabled: boolean): Promise<boolean> => desktop.invoke('hide-process-list:auto-hide-fullscreen:set', enabled),

  onSourceSwitchRequest: (callback: (data: SourceSwitchRequestData) => void): (() => void) => {
    const handler = (data: SourceSwitchRequestData) => {
      callback(data);
    };
    desktop.on('media:source-switch-request', handler);
    return () => {
      desktop.off('media:source-switch-request', handler);
    };
  },

  mediaAcceptSourceSwitch: (): Promise<void> => desktop.invoke('media:accept-source-switch'),

  mediaRejectSourceSwitch: (): Promise<void> => desktop.invoke('media:reject-source-switch'),

  themeModeGet: (): Promise<string> => desktop.invoke('theme:mode:get'),

  themeModeSet: (mode: string): Promise<boolean> => desktop.invoke('theme:mode:set', mode),

  settingsPreview: (channel: string, value: unknown): Promise<boolean> => desktop.invoke('settings:preview', channel, value),
  onSettingsChanged: subscribeSettings,

  islandOpacityGet: (): Promise<number> => desktop.invoke('island:opacity:get'),

  islandOpacitySet: (opacity: number): Promise<boolean> => desktop.invoke('island:opacity:set', opacity),

  expandMouseleaveIdleGet: (): Promise<boolean> => desktop.invoke('island:expand-mouseleave-idle:get'),

  expandMouseleaveIdleSet: (enabled: boolean): Promise<boolean> => desktop.invoke('island:expand-mouseleave-idle:set', enabled),

  maxexpandMouseleaveIdleGet: (): Promise<boolean> => desktop.invoke('island:maxexpand-mouseleave-idle:get'),

  maxexpandMouseleaveIdleSet: (enabled: boolean): Promise<boolean> => desktop.invoke('island:maxexpand-mouseleave-idle:set', enabled),

  idleClickExpandGet: (): Promise<boolean> => desktop.invoke('island:idle-click-expand:get'),

  idleClickExpandSet: (enabled: boolean): Promise<boolean> => desktop.invoke('island:idle-click-expand:set', enabled),

  springAnimationGet: (): Promise<boolean> => desktop.invoke('island:spring-animation:get'),

  springAnimationSet: (enabled: boolean): Promise<boolean> => desktop.invoke('island:spring-animation:set', enabled),

  animationSpeedGet: (): Promise<string> => desktop.invoke('island:animation-speed:get'),

  animationSpeedSet: (speed: string): Promise<boolean> => desktop.invoke('island:animation-speed:set', speed),

  islandScaleGet: (): Promise<number> => desktop.invoke('island:scale:get'),

  islandScaleSet: (scale: number): Promise<boolean> => desktop.invoke('island:scale:set', scale),

  shapeModeGet: (): Promise<string> => desktop.invoke('island:shape-mode:get'),

  shapeModeSet: (mode: string): Promise<boolean> => desktop.invoke('island:shape-mode:set', mode),

  onShapeModeChanged: (callback: (mode: string, targetX: number, targetY: number) => void): (() => void) => {
    const handler = (mode: string, targetX: number, targetY: number): void => {
      callback(mode, targetX, targetY);
    };
    desktop.on('island:shape-mode:changed', handler);
    return () => {
      desktop.off('island:shape-mode:changed', handler);
    };
  },

  clipboardReadText: (): Promise<string> => desktop.invoke('clipboard:read-text'),

  clipboardWriteText: (text: string): Promise<boolean> => desktop.invoke('clipboard:write-text', text),

  clipboardUrlMonitorGet: (): Promise<boolean> => desktop.invoke('clipboard:url-monitor:get'),

  clipboardUrlMonitorSet: (enabled: boolean): Promise<boolean> => desktop.invoke('clipboard:url-monitor:set', enabled),

  clipboardUrlDetectModeGet: (): Promise<'https-only' | 'http-https' | 'domain-only'> => desktop.invoke('clipboard:url-detect-mode:get'),

  clipboardUrlDetectModeSet: (mode: 'https-only' | 'http-https' | 'domain-only'): Promise<boolean> => desktop.invoke('clipboard:url-detect-mode:set', mode),

  clipboardUrlBlacklistGet: (): Promise<string[]> => desktop.invoke('clipboard:url-blacklist:get'),

  clipboardUrlBlacklistSet: (list: string[]): Promise<boolean> => desktop.invoke('clipboard:url-blacklist:set', list),

  clipboardUrlBlacklistAddDomain: (domain: string): Promise<boolean> => desktop.invoke('clipboard:url-blacklist:add-domain', domain),

  autostartGet: (): Promise<string> => desktop.invoke('island:autostart:get'),

  autostartSet: (mode: string): Promise<boolean> => desktop.invoke('island:autostart:set', mode),

  navOrderGet: (): Promise<NavOrderPayload> => desktop.invoke('island:nav-order:get'),

  navOrderSet: (payload: NavOrderPayload): Promise<boolean> => desktop.invoke('island:nav-order:set', payload),


  downloadStart: (payload: DownloadStartPayload): Promise<DownloadStartResult> => desktop.invoke('download:start', payload),

  downloadCancel: (taskId: string): Promise<boolean> => desktop.invoke('download:cancel', taskId),

  downloadPause: (taskId: string): Promise<boolean> => desktop.invoke('download:pause', taskId),

  downloadResume: (taskId: string): Promise<DownloadStartResult> => desktop.invoke('download:resume', taskId),

  downloadRemove: (taskId: string): Promise<boolean> => desktop.invoke('download:remove', taskId),

  downloadList: (): Promise<DownloadTask[]> => desktop.invoke('download:list'),

  downloadPickSavePath: (suggestedName?: string): Promise<string | null> => desktop.invoke('download:pick-save-path', suggestedName),

  downloadGetDefaultDir: (): Promise<string> => desktop.invoke('download:get-default-dir'),

  onDownloadTaskUpdated: (callback: (task: DownloadTask) => void): (() => void) => {
    const handler = (task: DownloadTask): void => {
      callback(task);
    };
    desktop.on('download:task-updated', handler);
    return () => {
      desktop.off('download:task-updated', handler);
    };
  },


  updaterCheck: (source?: string, resolvedUrl?: string): Promise<UpdaterCheckResult> => desktop.invoke('updater:check', source, resolvedUrl),

  updaterDownload: (source?: string, resolvedUrl?: string): Promise<boolean> => desktop.invoke('updater:download', source, resolvedUrl),

  updaterInstall: (): Promise<boolean> => desktop.invoke('updater:install'),

  updaterVersion: (): Promise<string> => desktop.invoke('updater:version'),

  guideReset: (): Promise<boolean> => desktop.invoke('guide:reset'),

  onTrayMenuOpen: (callback: (state: TrayMenuState) => void): (() => void) => {
    const handler = (state: TrayMenuState): void => {
      callback(state);
    };
    desktop.on(TRAY_MENU_CHANNELS.open, handler);
    return () => {
      desktop.off(TRAY_MENU_CHANNELS.open, handler);
    };
  },

  trayMenuMounted: (): void => {
    desktop.send(TRAY_MENU_CHANNELS.mounted);
  },

  trayMenuReady: (height: number): void => {
    desktop.send(TRAY_MENU_CHANNELS.ready, height);
  },

  trayMenuAction: (action: TrayMenuAction): void => {
    desktop.send(TRAY_MENU_CHANNELS.action, action);
  },

  trayMenuClose: (): void => {
    desktop.send(TRAY_MENU_CHANNELS.close);
  },

  onUpdaterProgress: (callback: (progress: UpdaterProgress) => void): (() => void) => {
    const handler = (data: UpdaterProgress): void => {
      callback(data);
    };
    desktop.on('updater:download-progress', handler);
    return () => {
      desktop.off('updater:download-progress', handler);
    };
  },

  onUpdaterDownloaded: (callback: (data: UpdaterDownloadedData) => void): (() => void) => {
    const handler = (data: UpdaterDownloadedData): void => {
      callback(data);
    };
    desktop.on('updater:update-downloaded', handler);
    return () => {
      desktop.off('updater:update-downloaded', handler);
    };
  },

  onUpdaterAvailable: (callback: (data: UpdaterAvailableData) => void): (() => void) => {
    const handler = (data: UpdaterAvailableData): void => {
      callback(data);
    };
    desktop.on('updater:update-available', handler);
    return () => {
      desktop.off('updater:update-available', handler);
    };
  },

  onUpdaterNotAvailable: (callback: (data: UpdaterNotAvailableData) => void): (() => void) => {
    const handler = (data: UpdaterNotAvailableData): void => {
      callback(data);
    };
    desktop.on('updater:update-not-available', handler);
    return () => {
      desktop.off('updater:update-not-available', handler);
    };
  },

  onUpdaterStartupAutoCheckRequest: (callback: (data: UpdaterStartupAutoCheckRequestData) => void): (() => void) => {
    let active = true;
    let receivedAt: number | null = null;
    const accept = (data: UpdaterStartupAutoCheckRequestData): void => {
      if (!active || receivedAt === data.requestedAt) return;
      callback(data);
      receivedAt = data.requestedAt;
      desktop.send('updater:startup-auto-check-received', data.requestedAt);
    };
    const handler = (data: UpdaterStartupAutoCheckRequestData): void => {
      accept(data);
    };
    desktop.on('updater:startup-auto-check-request', handler);
    const replayPending = async (): Promise<void> => {
      try {
        const data = await desktop.invoke<UpdaterStartupAutoCheckRequestData | null>('updater:startup-auto-check-ready');
        if (data) accept(data);
      } catch (error) {
        console.warn('[Updater] startup request handshake failed:', error);
      }
    };
    // eslint-disable-next-line promise/prefer-await-to-then
    replayPending().catch(console.error);
    return () => {
      active = false;
      desktop.off('updater:startup-auto-check-request', handler);
    };
  },

  onClipboardUrlsDetected: (callback: (data: ClipboardUrlsDetectedData) => void): (() => void) => {
    const handler = (data: ClipboardUrlsDetectedData): void => {
      callback(data);
    };
    desktop.on('clipboard:urls-detected', handler);
    return () => {
      desktop.off('clipboard:urls-detected', handler);
    };
  },

  clipboardOpenUrl: (url: string): Promise<boolean> => desktop.invoke('clipboard:open-url', url),

  onExternalAgentStarted: (callback: (data: ExternalAgentData) => void): (() => void) => {
    const handler = (data: ExternalAgentData): void => {
      callback(data);
    };
    desktop.on('external-agent:started', handler);
    return () => {
      desktop.off('external-agent:started', handler);
    };
  },

  onExternalAgentStopped: (callback: (data: ExternalAgentData) => void): (() => void) => {
    const handler = (data: ExternalAgentData): void => {
      callback(data);
    };
    desktop.on('external-agent:stopped', handler);
    return () => {
      desktop.off('external-agent:stopped', handler);
    };
  },

  claudeCodeEventDetail: (id: string, offset?: number): Promise<CliDetailPage> => desktop.invoke('claude-code:event:detail', id, offset),

  claudeCodeStatusGet: (): Promise<ClaudeCodeStatusSnapshot> => desktop.invoke('claude-code:status:get'),

  claudeCodeHookInstall: (): Promise<ClaudeCodeHookMutationResult> => desktop.invoke('claude-code:hook:install'),

  claudeCodeHookUninstall: (): Promise<ClaudeCodeHookMutationResult> => desktop.invoke('claude-code:hook:uninstall'),

  claudeCodeEventsClear: (): Promise<ClaudeCodeStatusSnapshot> => desktop.invoke('claude-code:events:clear'),

  claudeCodeSessionsDelete: (sessionIds: string[]): Promise<ClaudeCodeStatusSnapshot> => desktop.invoke('claude-code:sessions:delete', sessionIds),

  claudeCodePermissionResolve: (sessionId: string, decision: 'allow' | 'always' | 'deny'): Promise<ClaudeCodeStatusSnapshot> => desktop.invoke('claude-code:permission:resolve', sessionId, decision),

  onClaudeCodeStatusUpdated: (callback: (snapshot: ClaudeCodeStatusSnapshot) => void): (() => void) => subscribeCliStatus('claude-code:status-updated', 'claude-code:status:get', callback),

  codexEventDetail: (id: string, offset?: number): Promise<CliDetailPage> => desktop.invoke('codex:event:detail', id, offset),

  codexStatusGet: (): Promise<CodexStatusSnapshot> => desktop.invoke('codex:status:get'),

  codexMonitorEnable: (): Promise<CodexMonitorMutationResult> => desktop.invoke('codex:monitor:enable'),

  codexMonitorDisable: (): Promise<CodexMonitorMutationResult> => desktop.invoke('codex:monitor:disable'),

  codexEventsClear: (): Promise<CodexStatusSnapshot> => desktop.invoke('codex:events:clear'),

  codexSessionsDelete: (sessionIds: string[]): Promise<CodexStatusSnapshot> => desktop.invoke('codex:sessions:delete', sessionIds),

  onCodexStatusUpdated: (callback: (snapshot: CodexStatusSnapshot) => void): (() => void) => subscribeCliStatus('codex:status-updated', 'codex:status:get', callback),

  agentUsageSnapshotGet: (): Promise<AgentUsageSnapshot> => desktop.invoke('agent-usage:snapshot:get')
};

export default api;
