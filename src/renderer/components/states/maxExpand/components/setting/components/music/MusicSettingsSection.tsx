

/**
 * @file MusicSettingsSection.tsx
       
 */

import { useShallow } from 'zustand/react/shallow';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useIslandStore from '../../../../../../../store/slices';
import { SettingsPageNavigation, SettingsPageNavigationToggle } from '../SettingsPageNavigation';
import { PlayerIcon } from '../../../../../../../utils/SvgIcon/player-icon';
import { canonicalizeMusicWhitelistEntry, normalizeMusicWhitelist } from '../../../../../../../utils/musicWhitelist';
import { MusicLightsSettingsCard } from '../shared/MusicLightsSettingsCard';
import type { ReactElement } from 'react';
import type { MusicSettingsPageKey } from '../../utils/settingsConfig';

interface MusicSourceOption {
  value: string;
  label: string;
}

const PLAYER_ICON_MAP: Array<{ keywords: string[]; icon: string }> = [
  { keywords: ['qqmusic', 'qq音乐'], icon: PlayerIcon.QQMUSIC }, // i18n-exclude
  { keywords: ['netease', 'cloudmusic', '网易云'], icon: PlayerIcon.NETEASE }, // i18n-exclude
  { keywords: ['kugou', '酷狗'], icon: PlayerIcon.KUGOU }, // i18n-exclude
  { keywords: ['sodamusic', '汽水'], icon: PlayerIcon.SODAMUSIC }, // i18n-exclude
  { keywords: ['apple', 'applemusic'], icon: PlayerIcon.APPLE_MUSIC },
  { keywords: ['spotify'], icon: PlayerIcon.SPOTIFY },
  { keywords: ['youtube-music', '_crx_cinhimbnkkghhklpknlkffjgod'], icon: PlayerIcon.YOUTUBE_MUSIC },
];

function getPlayerIcon(name: string): string | null {
  const lower = name.toLowerCase();
  const match = PLAYER_ICON_MAP.find((entry) =>
    entry.keywords.some((kw) => lower.includes(kw)),
  );
  return match?.icon ?? null;
}

interface MusicConfigMessage {
  type: 'error' | 'success';
  text: string;
}

interface MusicSettingsSectionProps {
  currentMusicSettingsPageLabel: string;
  musicSettingsPage: MusicSettingsPageKey;
  whitelist: string[];
  setWhitelist: (list: string[]) => void;
  whitelistInputError: string;
  setWhitelistInputError: (value: string) => void;
  whitelistDraft: string;
  setWhitelistDraft: (value: string) => void;
  handleAddWhitelist: () => void;
  handleDetectSourceAppId: () => Promise<void>;
  detectingSourceAppId: boolean;
  detectedSources: Array<{ sourceAppId: string; isPlaying: boolean; hasTitle: boolean; thumbnail: string | null }>;
  lyricsSourceOptions: MusicSourceOption[];
  lyricsSource: string;
  setLyricsSource: (value: string) => void;
  lyricsKaraoke: boolean;
  setLyricsKaraoke: (value: boolean) => void;
  lyricsEnabled: boolean;
  setLyricsEnabled: (value: boolean) => void;
  lyricsTranslationEnabled: boolean;
  setLyricsTranslationEnabled: (value: boolean) => void;
  lyricsClock: boolean;
  setLyricsClock: (value: boolean) => void;
  lyricsCalibrateEnabled: boolean;
  setLyricsCalibrateEnabled: (value: boolean) => void;
  lyricsCalibrateDelay: number;
  setLyricsCalibrateDelay: (value: number) => void;
  musicSmtcUnsubscribeInput: string;
  setMusicSmtcUnsubscribeInput: (value: string) => void;
  musicSmtcNeverUnsubscribe: boolean;
  setMusicSmtcNeverUnsubscribe: (value: boolean) => void;
  saveMusicSmtcUnsubscribeConfig: () => Promise<void>;
  setMusicSmtcConfigMessage: (message: MusicConfigMessage | null) => void;
  musicSmtcConfigMessage: MusicConfigMessage | null;
  musicSettingsPages: MusicSettingsPageKey[];
  musicSettingsPageLabels: Record<MusicSettingsPageKey, string>;
  setMusicSettingsPage: (page: MusicSettingsPageKey) => void;
}

export function MusicSettingsSection(props: MusicSettingsSectionProps): ReactElement {
  const { t } = useTranslation();
  const [pageNavigationExpanded, setPageNavigationExpanded] = useState(false);
  const lyricsSourceOptionKeyMap: Record<string, string> = {
    auto: 'settings.music.lyrics.sourceOptions.auto',
    'netease-only': 'settings.music.lyrics.sourceOptions.neteaseOnly',
    'qqmusic-only': 'settings.music.lyrics.sourceOptions.qqmusicOnly',
    'kugou-only': 'settings.music.lyrics.sourceOptions.kugouOnly',
    'sodamusic-only': 'settings.music.lyrics.sourceOptions.sodamusicOnly',
    'applemusic-only': 'settings.music.lyrics.sourceOptions.applemusicOnly',
    'spotify-only': 'settings.music.lyrics.sourceOptions.spotifyOnly',
    'moekoe-only': 'settings.music.lyrics.sourceOptions.moekoeOnly',
    'lrclib-only': 'settings.music.lyrics.sourceOptions.lrclibOnly',
  };
  const {
    currentMusicSettingsPageLabel,
    musicSettingsPage,
    whitelist,
    setWhitelist,
    whitelistInputError,
    setWhitelistInputError,
    whitelistDraft,
    setWhitelistDraft,
    handleAddWhitelist,
    handleDetectSourceAppId,
    detectingSourceAppId,
    detectedSources,
    lyricsSourceOptions,
    lyricsSource,
    setLyricsSource,
    lyricsKaraoke,
    setLyricsKaraoke,
    lyricsEnabled,
    setLyricsEnabled,
    lyricsTranslationEnabled,
    setLyricsTranslationEnabled,
    lyricsClock,
    setLyricsClock,
    lyricsCalibrateEnabled,
    setLyricsCalibrateEnabled,
    lyricsCalibrateDelay,
    setLyricsCalibrateDelay,
    musicSmtcUnsubscribeInput,
    setMusicSmtcUnsubscribeInput,
    musicSmtcNeverUnsubscribe,
    setMusicSmtcNeverUnsubscribe,
    saveMusicSmtcUnsubscribeConfig,
    setMusicSmtcConfigMessage,
    musicSmtcConfigMessage,
    musicSettingsPages,
    musicSettingsPageLabels,
    setMusicSettingsPage,
  } = props;

  const { setMusicProvidersLogin } = useIslandStore(useShallow((store) => ({
    setMusicProvidersLogin: store.setMusicProvidersLogin,
  })));
  const [qishuiLoggedIn, setQishuiLoggedIn] = useState(false);
  const [qishuiAuthLoading, setQishuiAuthLoading] = useState(true);
  const [qishuiMode, setQishuiMode] = useState<'guest' | 'logged-in'>('guest');

  useEffect(() => {
    Promise.all([
      window.api.musicProviderAuthStatus('qishui'),
      window.api.musicProviderModeGet(),
    ])
      .then(([status, mode]) => {
        setQishuiLoggedIn(status.loggedIn);
        setQishuiMode(mode);
      })
      .catch(() => {
        setQishuiLoggedIn(false);
        setQishuiMode('guest');
      })
      .finally(() => setQishuiAuthLoading(false));
  }, []);

  const handleQishuiModeChange = (mode: 'guest' | 'logged-in'): void => {
    setQishuiMode(mode);
    window.api.musicProviderModeSet(mode).catch(() => { });
  };

  const handleQishuiAuthAction = (): void => {
    if (!qishuiLoggedIn) {
      setMusicProvidersLogin('qishui');
      return;
    }

    setQishuiAuthLoading(true);
    window.api.musicProviderAuthClear('qishui')
      .then(() => setQishuiLoggedIn(false))
      .finally(() => setQishuiAuthLoading(false));
  };

  return (
    <div className="max-expand-settings-section">
      <div className="max-expand-settings-title settings-app-title-line">
        <span>{t('settings.labels.music', { defaultValue: 'Music' })}</span>
        <span className="settings-app-title-sub">- {currentMusicSettingsPageLabel}</span>
        <SettingsPageNavigationToggle
          expanded={pageNavigationExpanded}
          label={t(pageNavigationExpanded ? 'settings.navigation.collapse' : 'settings.navigation.expand')}
          onToggle={() => setPageNavigationExpanded((current) => !current)}
        />
      </div>

      <div className="settings-app-pages-layout settings-music-pages-layout">
        <div className="settings-app-page-main">
          {musicSettingsPage === 'whitelist' && (
            <div className="settings-cards">
              <MusicLightsSettingsCard />

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.music.whitelist.title', { defaultValue: 'Player Whitelist' })}</div>
                  <div className="settings-card-subtitle">{t('settings.music.whitelist.hint', { defaultValue: 'Only whitelisted players can trigger music metadata' })}</div>
                </div>
                <div className="settings-whitelist-list">
                  {whitelist.length === 0 ? (
                    <span className="settings-hide-selected-empty">{t('settings.music.whitelist.empty', { defaultValue: 'No players added yet' })}</span>
                  ) : whitelist.map((item: string) => {
                    const playerIcon = getPlayerIcon(item);
                    return (
                      <div className="settings-whitelist-item" key={item}>
                        {playerIcon && <img className="settings-whitelist-icon" src={playerIcon} alt="" />}
                        <span className="settings-whitelist-name">{item}</span>
                        <button
                          className="settings-whitelist-remove"
                          type="button"
                          title={t('settings.common.remove', { defaultValue: 'Remove' })}
                          onClick={() => {
                            const next = normalizeMusicWhitelist(
                              whitelist.filter((entry) => canonicalizeMusicWhitelistEntry(entry) !== canonicalizeMusicWhitelistEntry(item)),
                            );
                            setWhitelist(next);
                            window.api.musicWhitelistSet(next).catch(() => { });
                          }}
                        >
                          ×
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.music.whitelist.addTitle', { defaultValue: 'Add Player' })}</div>
                  <div className="settings-card-subtitle">{t('settings.music.whitelist.addHint', { defaultValue: 'Enter a player process name manually, or detect it from the current SMTC session' })}</div>
                </div>
                <div className="settings-whitelist-add-row">
                  <input
                    className={`settings-whitelist-input${whitelistInputError ? ' error' : ''}`}
                    type="text"
                    placeholder={whitelistInputError || t('settings.music.whitelist.placeholder', { defaultValue: 'Enter player process name (e.g. Spotify.exe)' })}
                    value={whitelistDraft}
                    onFocus={() => { if (whitelistInputError) setWhitelistInputError(''); }}
                    onChange={(e) => {
                      setWhitelistDraft(e.target.value);
                      if (whitelistInputError) setWhitelistInputError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddWhitelist();
                    }}
                  />
                  <button className="settings-whitelist-add-btn" type="button" onClick={() => { handleAddWhitelist(); }}>{t('settings.common.add', { defaultValue: 'Add' })}</button>
                </div>
                <div className="settings-whitelist-add-row" style={{ display: 'flex', alignItems: 'center' }}>
                  <button
                    className="settings-whitelist-add-btn"
                    type="button"
                    onClick={() => {
                      if (whitelistInputError) setWhitelistInputError('');
                      handleDetectSourceAppId().catch(() => { });
                    }}
                    disabled={detectingSourceAppId}
                  >
                    {detectingSourceAppId
                      ? t('settings.music.whitelist.fetching', { defaultValue: 'Fetching...' })
                      : t('settings.music.whitelist.fetchSourceProcess', { defaultValue: 'Fetch Playing Process' })}
                  </button>
                </div>
                {detectedSources.length > 0 && (
                  <div className="settings-card-subgroup">
                    <div className="settings-card-subgroup-title">{t('settings.music.whitelist.detectedTitle', { defaultValue: 'Currently Detected' })}</div>
                    <div className="settings-whitelist-detected-list">
                      {detectedSources.map((source) => {
                        const sourceId = canonicalizeMusicWhitelistEntry(source.sourceAppId);
                        const alreadyAdded = whitelist.some((w) => canonicalizeMusicWhitelistEntry(w).toLowerCase() === sourceId.toLowerCase());
                        return (
                          <div className="settings-whitelist-detected-item" key={source.sourceAppId}>
                            {source.thumbnail && (
                              <img
                                className="settings-whitelist-detected-thumb"
                                src={source.thumbnail}
                                alt=""
                              />
                            )}
                            <span className="settings-whitelist-detected-name">{source.sourceAppId}</span>
                            {alreadyAdded ? (
                              <span className="settings-whitelist-detected-badge">{t('settings.music.whitelist.added', { defaultValue: 'Added' })}</span>
                            ) : (
                              <button
                                className="settings-whitelist-add-btn"
                                type="button"
                                onClick={() => {
                                  const next = normalizeMusicWhitelist([...whitelist, sourceId]);
                                  setWhitelist(next);
                                  window.api.musicWhitelistSet(next).catch(() => { });
                                }}
                              >
                                {t('settings.common.add', { defaultValue: 'Add' })}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}

          {musicSettingsPage === 'lyrics' && (
            <div className="settings-cards">
              <MusicLightsSettingsCard />

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.music.lyrics.enabledTitle', { defaultValue: 'Lyrics Feature' })}</div>
                  <div className="settings-card-subtitle">{t('settings.music.lyrics.enabledHint', { defaultValue: 'When disabled, no lyrics network requests are sent and lyrics are not displayed; while music plays the island shows only the song title' })}</div>
                </div>
                <div className="settings-card-inline-row">
                  <label className="settings-card-check">
                    <input
                      type="checkbox"
                      checked={lyricsEnabled}
                      onChange={(e) => {
                        setLyricsEnabled(e.target.checked);
                        window.api.musicLyricsEnabledSet(e.target.checked).catch(() => { });
                        window.dispatchEvent(new CustomEvent('island:setting-changed', { detail: { channel: 'music:lyrics-enabled', value: e.target.checked } }));
                      }}
                    />
                    {t('settings.music.lyrics.enabledToggle', { defaultValue: 'Enable lyrics feature' })}
                  </label>
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.music.lyrics.translationTitle', { defaultValue: 'Translation Lyrics' })}</div>
                  <div className="settings-card-subtitle">{t('settings.music.lyrics.translationHint', { defaultValue: 'When disabled, translation lyrics are not displayed and the island does not switch to translation lyrics state' })}</div>
                </div>
                <div className="settings-card-inline-row">
                  <label className="settings-card-check">
                    <input
                      type="checkbox"
                      checked={lyricsTranslationEnabled}
                      onChange={(e) => {
                        setLyricsTranslationEnabled(e.target.checked);
                        window.api.musicLyricsTranslationEnabledSet(e.target.checked).catch(() => { });
                        window.dispatchEvent(new CustomEvent('island:setting-changed', { detail: { channel: 'music:lyrics-translation-enabled', value: e.target.checked } }));
                      }}
                    />
                    {t('settings.music.lyrics.translationToggle', { defaultValue: 'Show translation lyrics' })}
                  </label>
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.music.lyrics.title', { defaultValue: 'Lyrics Source' })}</div>
                  <div className="settings-card-subtitle">{t('settings.music.lyrics.hint', { defaultValue: 'Auto mode selects source by detected SMTC player and falls back to LRCLIB' })}</div>
                </div>
                <div className="settings-lyrics-source-options">
                  {lyricsSourceOptions.map((opt) => (
                    <button
                      key={opt.value}
                      className={`settings-lyrics-source-btn ${lyricsSource === opt.value ? 'active' : ''}`}
                      type="button"
                      onClick={() => {
                        setLyricsSource(opt.value);
                        window.api.musicLyricsSourceSet(opt.value).catch(() => { });
                      }}
                    >
                      {t(lyricsSourceOptionKeyMap[opt.value] || '', { defaultValue: opt.label })}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.music.lyrics.displayTitle', { defaultValue: 'Lyrics Display' })}</div>
                  <div className="settings-card-subtitle">{t('settings.music.lyrics.displayHint', { defaultValue: 'Control how lyrics are rendered on screen' })}</div>
                </div>

                <div className="settings-card-subgroup">
                  <div className="settings-card-subgroup-title">{t('settings.music.lyrics.karaokeTitle', { defaultValue: 'Karaoke Highlight' })}</div>
                  <div className="settings-music-hint">{t('settings.music.lyrics.karaokeHint', { defaultValue: 'Enable word-by-word highlight effects' })}</div>
                  <div className="settings-card-inline-row">
                    <label className="settings-card-check">
                      <input
                        type="checkbox"
                        checked={lyricsKaraoke}
                        onChange={(e) => {
                          setLyricsKaraoke(e.target.checked);
                          window.api.musicLyricsKaraokeSet(e.target.checked).catch(() => { });
                          window.dispatchEvent(new CustomEvent('island:setting-changed', { detail: { channel: 'music:lyrics-karaoke', value: e.target.checked } }));
                        }}
                      />
                      {t('settings.music.lyrics.karaokeToggle', { defaultValue: 'Enable karaoke highlight' })}
                    </label>
                  </div>
                </div>

                <div className="settings-card-subgroup">
                  <div className="settings-card-subgroup-title">{t('settings.music.lyrics.clockTitle', { defaultValue: 'Lyrics Clock' })}</div>
                  <div className="settings-music-hint">{t('settings.music.lyrics.clockHint', { defaultValue: 'Show current Beijing time between cover and lyrics' })}</div>
                  <div className="settings-card-inline-row">
                    <label className="settings-card-check">
                      <input
                        type="checkbox"
                        checked={lyricsClock}
                        onChange={(e) => {
                          setLyricsClock(e.target.checked);
                          window.api.musicLyricsClockSet(e.target.checked).catch(() => { });
                        }}
                      />
                      {t('settings.music.lyrics.clockToggle', { defaultValue: 'Show current time' })}
                    </label>
                  </div>
                </div>

                <div className="settings-card-subgroup">
                  <div className="settings-card-subgroup-title">{t('settings.music.lyrics.calibrateTitle', { defaultValue: 'Lyrics Calibration' })}</div>
                  <div className="settings-music-hint">{t('settings.music.lyrics.calibrateHint', { defaultValue: 'Resync playback position after the selected delay while playing. Pausing stops the countdown; changes apply to the current song immediately.' })}</div>
                  <div className="settings-card-inline-row">
                    <label className="settings-card-check">
                      <input
                        type="checkbox"
                        checked={lyricsCalibrateEnabled}
                        onChange={(e) => {
                          setLyricsCalibrateEnabled(e.target.checked);
                          window.api.musicLyricsCalibrateEnabledSet(e.target.checked).catch(() => { });
                        }}
                      />
                      {t('settings.music.lyrics.calibrateToggle', { defaultValue: 'Enable lyrics calibration' })}
                    </label>
                  </div>
                </div>
                {lyricsCalibrateEnabled && (
                  <div className="settings-card-subgroup">
                    <div className="settings-hotkey-row" style={{ alignItems: 'center' }}>
                      <label className="settings-field" style={{ flex: 1 }}>
                        <span className="settings-field-label">{t('settings.music.lyrics.calibrateDelayLabel', { defaultValue: 'Trigger delay (seconds)' })}</span>
                        <input
                          className="settings-field-input"
                          type="number"
                          min={0}
                          max={120}
                          value={lyricsCalibrateDelay}
                          onChange={(e) => {
                            const val = Math.max(0, Math.min(120, Math.floor(Number(e.target.value) || 0)));
                            setLyricsCalibrateDelay(val);
                            window.api.musicLyricsCalibrateDelaySet(val).catch(() => { });
                          }}
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}

          {musicSettingsPage === 'smtc' && (
            <div className="settings-cards">

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.music.smtc.title', { defaultValue: 'SMTC Auto Unsubscribe' })}</div>
                  <div className="settings-card-subtitle">{t('settings.music.smtc.hint', { defaultValue: 'Clean stale sessions with no updates for long periods' })}</div>
                </div>
                <div className="settings-hotkey-row" style={{ alignItems: 'center' }}>
                  <label className="settings-field" style={{ flex: 1 }}>
                    <span className="settings-field-label">{t('settings.music.smtc.unsubscribeMs', { defaultValue: 'Unsubscribe timeout (ms)' })}</span>
                    <input
                      className="settings-field-input"
                      type="number"
                      min={1000}
                      step={1000}
                      value={musicSmtcUnsubscribeInput}
                      disabled={musicSmtcNeverUnsubscribe}
                      onChange={(e) => {
                        setMusicSmtcUnsubscribeInput(e.target.value);
                        if (musicSmtcConfigMessage) setMusicSmtcConfigMessage(null);
                      }}
                    />
                  </label>
                </div>
                <div className="settings-hotkey-row" style={{ alignItems: 'center' }}>
                  <label className="settings-card-check">
                    <input
                      type="checkbox"
                      checked={musicSmtcNeverUnsubscribe}
                      onChange={(e) => {
                        setMusicSmtcNeverUnsubscribe(e.target.checked);
                        if (musicSmtcConfigMessage) setMusicSmtcConfigMessage(null);
                      }}
                    />
                    {t('settings.music.smtc.neverUnsubscribe', { defaultValue: 'Never unsubscribe' })}
                  </label>
                  <button
                    className="settings-hotkey-btn"
                    type="button"
                    onClick={() => {
                      saveMusicSmtcUnsubscribeConfig().catch((error: unknown) => {
                        setMusicSmtcConfigMessage({
                          type: 'error',
                          text: t('settings.common.saveFailed', {
                            defaultValue: 'Save failed: {{error}}',
                            error: error instanceof Error ? error.message : t('settings.common.unknownError', { defaultValue: 'Unknown error' }),
                          }),
                        });
                      });
                    }}
                  >
                    {t('settings.common.save', { defaultValue: 'Save' })}
                  </button>
                </div>
                {musicSmtcConfigMessage && (
                  <div className="settings-music-hint" style={{ color: musicSmtcConfigMessage.type === 'error' ? '#ff8b8b' : '#7df2a0' }}>
                    {musicSmtcConfigMessage.text}
                  </div>
                )}
              </div>

            </div>
          )}

          {musicSettingsPage === 'providers' && (
            <div className="settings-cards">

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.music.providers.mode.title', { defaultValue: 'Soda Music request mode' })}</div>
                  <div className="settings-card-subtitle">{t('settings.music.providers.mode.hint', { defaultValue: 'Guest mode is used by default; logged-in mode requires a connected Soda Music account' })}</div>
                </div>
                <div className="settings-lyrics-source-options">
                  {(['guest', 'logged-in'] as const).map((mode) => (
                    <button
                      key={mode}
                      className={`settings-lyrics-source-btn ${qishuiMode === mode ? 'active' : ''}`}
                      type="button"
                      disabled={qishuiAuthLoading || (mode === 'logged-in' && !qishuiLoggedIn)}
                      onClick={() => handleQishuiModeChange(mode)}
                    >
                      {t(`settings.music.providers.mode.${mode}`, {
                        defaultValue: mode === 'guest' ? '非登录态' : '登录态',
                      })}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div className="settings-card-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <img className="settings-provider-icon-img no-filter" src={PlayerIcon.SODAMUSIC} alt="" width={16} height={16} style={{ flexShrink: 0 }} />
                      {t('settings.music.providers.sodaMusic.title', { defaultValue: 'Soda Music Provider' })}
                    </div>
                    <button
                      className={`settings-hotkey-btn${qishuiLoggedIn ? ' settings-hotkey-btn-danger' : ''}`}
                      type="button"
                      disabled={qishuiAuthLoading}
                      onClick={handleQishuiAuthAction}
                    >
                      {t(qishuiLoggedIn ? 'settings.musicProviderLogin.actions.logout' : 'settings.music.providers.sodaMusic.login', {
                        defaultValue: qishuiLoggedIn ? '退出登录' : '登录',
                      })}
                    </button>
                  </div>
                </div>
              </div>

            </div>
          )}
        </div>

        <SettingsPageNavigation
          activePage={musicSettingsPage}
          expanded={pageNavigationExpanded}
          pages={musicSettingsPages}
          pageLabels={musicSettingsPageLabels}
          navigationLabel={t('settings.music.pagination')}
          onSelectPage={setMusicSettingsPage}
        />
      </div>
    </div>
  );
}
