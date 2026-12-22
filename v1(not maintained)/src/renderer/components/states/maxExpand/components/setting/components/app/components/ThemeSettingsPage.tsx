
import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { BUILTIN_WALLPAPERS } from '../../../../../../../../assets/wallpaper/builtinWallpapers';
import useIslandStore from '../../../../../../../../store/slices';
import { SvgIcon } from '../../../../../../../../utils/SvgIcon';
import { injectFontFace, releaseCustomFonts } from '../../../../../../../../utils/font';
import { useIslandCornerStyle } from '../../../../../../../hooks/useIslandCornerStyle';
import { MusicLightsSettingsCard } from '../../shared/MusicLightsSettingsCard';
import type { AppSettingsSectionProps } from './types';

type ThemeSettingsPageProps = Pick<
  AppSettingsSectionProps,
  | 'themeMode'
  | 'setThemeModeState'
  | 'applyThemeMode'
  | 'standaloneMacControls'
  | 'setStandaloneMacControls'
  | 'bgMediaType'
  | 'bgMediaPreviewUrl'
  | 'bgVideoFit'
  | 'setBgVideoFit'
  | 'bgVideoMuted'
  | 'setBgVideoMuted'
  | 'bgVideoLoop'
  | 'setBgVideoLoop'
  | 'bgVideoVolume'
  | 'setBgVideoVolume'
  | 'bgVideoRate'
  | 'setBgVideoRate'
  | 'bgVideoHwDecode'
  | 'setBgVideoHwDecode'
  | 'syncDesktopWallpaperOnBackgroundChange'
  | 'setSyncDesktopWallpaperOnBackgroundChange'
  | 'bgImageOpacity'
  | 'bgImageBlur'
  | 'setBgImageOpacity'
  | 'setBgImageBlur'
  | 'applyBgOpacity'
  | 'applyBgBlur'
  | 'applyBgVideoFit'
  | 'applyBgVideoMuted'
  | 'applyBgVideoLoop'
  | 'applyBgVideoVolume'
  | 'applyBgVideoRate'
  | 'applyBgVideoHwDecode'
  | 'persistBgOpacity'
  | 'persistBgBlur'
  | 'persistBgVideoFit'
  | 'persistBgVideoMuted'
  | 'persistBgVideoLoop'
  | 'persistBgVideoVolume'
  | 'persistBgVideoRate'
  | 'persistBgVideoHwDecode'
  | 'bgOpacitySaveTimerRef'
  | 'bgBlurSaveTimerRef'
  | 'handleSelectBgImage'
  | 'handleSelectBgVideo'
  | 'handleClearBgImage'
  | 'handleSelectBuiltinBgImage'
  | 'islandOpacity'
  | 'setIslandOpacity'
  | 'applyIslandOpacity'
  | 'persistIslandOpacity'
  | 'opacitySaveTimerRef'
  | 'autoDimEnabled'
  | 'handleAutoDimEnabledChange'
  | 'autoDimDelaySec'
  | 'handleAutoDimDelayChange'
>;

const UI_FONT_STORE_KEY = 'ui-font-family';
const LYRICS_FONT_STORE_KEY = 'lyrics-font-family';
const UI_CUSTOM_FONTS_STORE_KEY = 'ui-custom-fonts';
const LYRICS_CUSTOM_FONTS_STORE_KEY = 'lyrics-custom-fonts';

const FONT_PRESETS = [
  { value: 'default', i18nKey: 'settings.app.theme.fontDefault', css: "'Microsoft YaHei', 'PingFang SC', -apple-system, sans-serif" },
  { value: 'microsoft-yahei', i18nKey: 'settings.app.theme.fontMicrosoftYahei', css: "'Microsoft YaHei', sans-serif" },
  { value: 'simhei', i18nKey: 'settings.app.theme.fontSimhei', css: "'SimHei', sans-serif" },
  { value: 'simsun', i18nKey: 'settings.app.theme.fontSimsun', css: "'SimSun', serif" },
  { value: 'kaiti', i18nKey: 'settings.app.theme.fontKaiti', css: "'KaiTi', serif" },
  { value: 'fangsong', i18nKey: 'settings.app.theme.fontFangsong', css: "'FangSong', serif" },
  { value: 'cascadia-code', i18nKey: 'settings.app.theme.fontCascadiaCode', css: "'Cascadia Code', 'JetBrains Mono', Consolas, monospace" },
  { value: 'jetbrains-mono', i18nKey: 'settings.app.theme.fontJetbrainsMono', css: "'JetBrains Mono', 'Cascadia Code', Consolas, monospace" },
  { value: 'consolas', i18nKey: 'settings.app.theme.fontConsolas', css: "Consolas, 'Courier New', monospace" },
] as const;

interface CustomFont {
  name: string;
  path: string;
}

export function ThemeSettingsPage({
  themeMode,
  setThemeModeState,
  applyThemeMode,
  standaloneMacControls,
  setStandaloneMacControls,
  bgMediaType,
  bgMediaPreviewUrl,
  bgVideoFit,
  setBgVideoFit,
  bgVideoMuted,
  setBgVideoMuted,
  bgVideoLoop,
  setBgVideoLoop,
  bgVideoVolume,
  setBgVideoVolume,
  bgVideoRate,
  setBgVideoRate,
  bgVideoHwDecode,
  setBgVideoHwDecode,
  syncDesktopWallpaperOnBackgroundChange,
  setSyncDesktopWallpaperOnBackgroundChange,
  bgImageOpacity,
  bgImageBlur,
  setBgImageOpacity,
  setBgImageBlur,
  applyBgOpacity,
  applyBgBlur,
  applyBgVideoFit,
  applyBgVideoMuted,
  applyBgVideoLoop,
  applyBgVideoVolume,
  applyBgVideoRate,
  applyBgVideoHwDecode,
  persistBgOpacity,
  persistBgBlur,
  persistBgVideoFit,
  persistBgVideoMuted,
  persistBgVideoLoop,
  persistBgVideoVolume,
  persistBgVideoRate,
  persistBgVideoHwDecode,
  bgOpacitySaveTimerRef,
  bgBlurSaveTimerRef,
  handleSelectBgImage,
  handleSelectBgVideo,
  handleClearBgImage,
  handleSelectBuiltinBgImage,
  islandOpacity,
  setIslandOpacity,
  applyIslandOpacity,
  persistIslandOpacity,
  opacitySaveTimerRef,
  autoDimEnabled,
  handleAutoDimEnabledChange,
  autoDimDelaySec,
  handleAutoDimDelayChange,
}: ThemeSettingsPageProps): ReactElement {
  const { t } = useTranslation();
  const [cornerStyle, setCornerStyle, cornerStyleSaveFailed] = useIslandCornerStyle();
  const setNotification = useIslandStore((s) => s.setNotification);
  const [uiFont, setUIFont] = useState<string>('default');
  const [lyricsFont, setLyricsFont] = useState<string>('default');
  const [uiCustomFonts, setUiCustomFonts] = useState<CustomFont[]>([]);
  const [lyricsCustomFonts, setLyricsCustomFonts] = useState<CustomFont[]>([]);

  const bgPreviewVideoRef = useRef<HTMLVideoElement | null>(null);
  const bgPreviewVideoLoopRef = useRef<boolean>(bgVideoLoop);

  useEffect(() => {
    bgPreviewVideoLoopRef.current = bgVideoLoop;
  }, [bgVideoLoop]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      window.api.storeRead(UI_FONT_STORE_KEY),
      window.api.storeRead(LYRICS_FONT_STORE_KEY),
      window.api.storeRead(UI_CUSTOM_FONTS_STORE_KEY),
      window.api.storeRead(LYRICS_CUSTOM_FONTS_STORE_KEY),
    ]).then(([uiVal, lyricsVal, uiCustom, lyricsCustom]) => {
      if (cancelled) return;
      if (typeof uiVal === 'string') setUIFont(uiVal);
      if (typeof lyricsVal === 'string') setLyricsFont(lyricsVal);
      if (Array.isArray(uiCustom)) setUiCustomFonts(uiCustom as CustomFont[]);
      if (Array.isArray(lyricsCustom)) setLyricsCustomFonts(lyricsCustom as CustomFont[]);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const el = bgPreviewVideoRef.current;
    if (!el) return;
    el.volume = Math.max(0, Math.min(1, bgVideoVolume));
    el.playbackRate = Math.max(0.25, Math.min(3, bgVideoRate));
  }, [bgVideoVolume, bgVideoRate]);

  useEffect(() => {
    if (bgMediaType !== 'video' || !bgMediaPreviewUrl) return;
    const el = bgPreviewVideoRef.current;
    if (!el) return;
    el.loop = false;

    const restart = (): void => {
      if (!bgPreviewVideoLoopRef.current) return;
      try {
        el.currentTime = 0;
      } catch {
        // noop
      }
      el.play().catch(() => {});
    };

    const onEnded = (): void => {
      restart();
    };

    const onTimeUpdate = (): void => {
      if (!bgPreviewVideoLoopRef.current) return;
      const duration = el.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      if (duration - el.currentTime <= 0.12) {
        restart();
      }
    };

    el.addEventListener('ended', onEnded);
    el.addEventListener('timeupdate', onTimeUpdate);
    return () => {
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('timeupdate', onTimeUpdate);
    };
  }, [bgMediaType, bgMediaPreviewUrl]);

  useEffect(() => {
    if (!bgVideoLoop) return;
    const el = bgPreviewVideoRef.current;
    if (!el) return;
    if (el.ended) {
      try {
        el.currentTime = 0;
      } catch {
        // noop
      }
      el.play().catch(() => {});
    }
  }, [bgVideoLoop]);

  return (
    <div className="max-expand-settings-section">
      <div className="settings-cards">
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.theme.cornerStyleTitle')}</div>
            <div className="settings-card-subtitle">{t('settings.app.theme.cornerStyleHint')}</div>
          </div>
          <div className="settings-lyrics-source-options" role="group" aria-label={t('settings.app.theme.cornerStyleTitle')}>
            {([
              { value: 'rounded', label: t('settings.app.theme.cornerStyleRounded') },
              { value: 'concave', label: t('settings.app.theme.cornerStyleConcave') },
            ] as const).map(({ value, label }) => (
              <button
                key={value}
                className={`settings-lyrics-source-btn ${cornerStyle === value ? 'active' : ''}`}
                type="button"
                aria-pressed={cornerStyle === value}
                onClick={() => setCornerStyle(value)}
              >
                {label}
              </button>
            ))}
          </div>
          {cornerStyleSaveFailed && <div className="settings-music-hint" role="alert">{t('settings.app.theme.cornerStyleSaveError')}</div>}
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.theme.title', { defaultValue: 'Theme Mode' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.theme.hint', { defaultValue: 'Switch dark/light/system themes' })}</div>
          </div>
          <div className="settings-lyrics-source-options">
            {([
              { value: 'dark', label: t('settings.app.theme.dark', { defaultValue: 'Dark' }) },
              { value: 'light', label: t('settings.app.theme.light', { defaultValue: 'Light' }) },
              { value: 'system', label: t('settings.app.theme.system', { defaultValue: 'System' }) },
            ] as Array<{ value: 'dark' | 'light' | 'system'; label: string }>).map((opt) => (
              <button
                key={opt.value}
                className={`settings-lyrics-source-btn ${themeMode === opt.value ? 'active' : ''}`}
                type="button"
                onClick={(event) => {
                  setThemeModeState(opt.value);
                  applyThemeMode(opt.value, { x: event.clientX, y: event.clientY }).catch(() => {});
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <MusicLightsSettingsCard />

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.theme.uiFontTitle', { defaultValue: 'UI Font' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.theme.uiFontHint', { defaultValue: 'Choose the font for the island interface' })}</div>
          </div>
          <div className="settings-lyrics-source-options">
            {FONT_PRESETS.map((font) => (
              <button
                key={font.value}
                className={`settings-lyrics-source-btn ${uiFont === font.value ? 'active' : ''}`}
                type="button"
                onClick={() => {
                  setUIFont(font.value);
                  releaseCustomFonts('Capsule-UI');
                  document.documentElement.style.setProperty('--island-ui-font', font.css);
                  window.api.storeWrite(UI_FONT_STORE_KEY, font.value).catch(() => {});
                }}
              >
                {t(font.i18nKey)}
              </button>
            ))}
            {uiCustomFonts.map((font) => (
              <button
                key={font.path}
                className={`settings-lyrics-source-btn ${uiFont === `custom:${font.path}` ? 'active' : ''}`}
                type="button"
                onClick={() => {
                  const key = `custom:${font.path}`;
                  setUIFont(key);
                  window.api.readFontFile(font.path).then((result) => {
                    if (!result) return;
                    const css = injectFontFace(`Capsule-UI-${font.name}`, result.url ?? result.data, result.ext);
                    document.documentElement.style.setProperty('--island-ui-font', css);
                  }).catch(() => {});
                  window.api.storeWrite(UI_FONT_STORE_KEY, key).catch(() => {});
                }}
              >
                {font.name}
                <button
                  className="settings-font-delete"
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const next = uiCustomFonts.filter((f) => f.path !== font.path);
                    setUiCustomFonts(next);
                    window.api.storeWrite(UI_CUSTOM_FONTS_STORE_KEY, next).catch(() => {});
                    if (uiFont === `custom:${font.path}`) {
                      const fallback = FONT_PRESETS[0];
                      setUIFont(fallback.value);
                      releaseCustomFonts('Capsule-UI');
                      document.documentElement.style.setProperty('--island-ui-font', fallback.css);
                      window.api.storeWrite(UI_FONT_STORE_KEY, fallback.value).catch(() => {});
                    }
                  }}
                >
                  <img className="settings-font-delete-icon" src={SvgIcon.CANCEL} alt="" draggable={false} />
                </button>
              </button>
            ))}
            <button
              className="settings-lyrics-source-btn"
              type="button"
              onClick={() => {
                window.api.openFontDialog().then((result) => {
                  if (!result) return;
                  const entry: CustomFont = { name: result.name, path: result.path };
                  const exists = uiCustomFonts.some((f) => f.path === result.path);
                  if (exists) return;
                  const next = [...uiCustomFonts, entry];
                  setUiCustomFonts(next);
                  window.api.storeWrite(UI_CUSTOM_FONTS_STORE_KEY, next).catch(() => {});
                  injectFontFace(`Capsule-UI-${result.name}`, result.url ?? result.data, result.ext);
                  const key = `custom:${result.path}`;
                  setUIFont(key);
                  document.documentElement.style.setProperty('--island-ui-font', `'Capsule-UI-${result.name}', sans-serif`);
                  window.api.storeWrite(UI_FONT_STORE_KEY, key).catch(() => {});
                }).catch(() => {});
              }}
            >
              + {t('settings.app.theme.addCustomFont', { defaultValue: 'Add Font' })}
            </button>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.theme.lyricsFontTitle', { defaultValue: 'Lyrics Font' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.theme.lyricsFontHint', { defaultValue: 'Choose the font for lyrics display' })}</div>
          </div>
          <div className="settings-lyrics-source-options">
            {FONT_PRESETS.map((font) => (
              <button
                key={font.value}
                className={`settings-lyrics-source-btn ${lyricsFont === font.value ? 'active' : ''}`}
                type="button"
                onClick={() => {
                  setLyricsFont(font.value);
                  releaseCustomFonts('Capsule-Lyrics');
                  document.documentElement.style.setProperty('--island-lyrics-font', font.css);
                  window.api.storeWrite(LYRICS_FONT_STORE_KEY, font.value).catch(() => {});
                }}
              >
                {t(font.i18nKey)}
              </button>
            ))}
            {lyricsCustomFonts.map((font) => (
              <button
                key={font.path}
                className={`settings-lyrics-source-btn ${lyricsFont === `custom:${font.path}` ? 'active' : ''}`}
                type="button"
                onClick={() => {
                  const key = `custom:${font.path}`;
                  setLyricsFont(key);
                  window.api.readFontFile(font.path).then((result) => {
                    if (!result) return;
                    const css = injectFontFace(`Capsule-Lyrics-${font.name}`, result.url ?? result.data, result.ext);
                    document.documentElement.style.setProperty('--island-lyrics-font', css);
                  }).catch(() => {});
                  window.api.storeWrite(LYRICS_FONT_STORE_KEY, key).catch(() => {});
                }}
              >
                {font.name}
                <button
                  className="settings-font-delete"
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const next = lyricsCustomFonts.filter((f) => f.path !== font.path);
                    setLyricsCustomFonts(next);
                    window.api.storeWrite(LYRICS_CUSTOM_FONTS_STORE_KEY, next).catch(() => {});
                    if (lyricsFont === `custom:${font.path}`) {
                      const fallback = FONT_PRESETS[0];
                      setLyricsFont(fallback.value);
                      releaseCustomFonts('Capsule-Lyrics');
                      document.documentElement.style.setProperty('--island-lyrics-font', fallback.css);
                      window.api.storeWrite(LYRICS_FONT_STORE_KEY, fallback.value).catch(() => {});
                    }
                  }}
                >
                  <img className="settings-font-delete-icon" src={SvgIcon.CANCEL} alt="" draggable={false} />
                </button>
              </button>
            ))}
            <button
              className="settings-lyrics-source-btn"
              type="button"
              onClick={() => {
                window.api.openFontDialog().then((result) => {
                  if (!result) return;
                  const entry: CustomFont = { name: result.name, path: result.path };
                  const exists = lyricsCustomFonts.some((f) => f.path === result.path);
                  if (exists) return;
                  const next = [...lyricsCustomFonts, entry];
                  setLyricsCustomFonts(next);
                  window.api.storeWrite(LYRICS_CUSTOM_FONTS_STORE_KEY, next).catch(() => {});
                  injectFontFace(`Capsule-Lyrics-${result.name}`, result.url ?? result.data, result.ext);
                  const key = `custom:${result.path}`;
                  setLyricsFont(key);
                  document.documentElement.style.setProperty('--island-lyrics-font', `'Capsule-Lyrics-${result.name}', sans-serif`);
                  window.api.storeWrite(LYRICS_FONT_STORE_KEY, key).catch(() => {});
                }).catch(() => {});
              }}
            >
              + {t('settings.app.theme.addCustomFont', { defaultValue: 'Add Font' })}
            </button>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.theme.windowControlsTitle', { defaultValue: 'Standalone Window Controls Style' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.theme.windowControlsHint', { defaultValue: 'When enabled, the top-right controls in standalone window use macOS-style traffic-light dots' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={standaloneMacControls}
                onChange={(event) => {
                  const next = event.target.checked;
                  if (next === standaloneMacControls) return;
                  setStandaloneMacControls(next);
                  window.api.storeWrite('standalone-window-mac-controls', next).catch(() => {});

                  const restartRequiredNotification = {
                    title: t('settings.app.notifications.configChanged.title', { defaultValue: 'Configuration Changed' }),
                    body: t('settings.app.notifications.windowControlsChanged.body', { defaultValue: 'Standalone window controls style changed.' }),
                    icon: SvgIcon.SETTING,
                    type: 'restart-required',
                  } as const;

                  setNotification(restartRequiredNotification);
                  window.api.settingsPreview('notification:show', restartRequiredNotification).catch(() => {});
                }}
              />
              {t('settings.app.theme.windowControlsMacToggle', { defaultValue: 'Use Mac-style window controls' })}
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.theme.bgCardTitle', { defaultValue: 'Wallpaper Background' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.theme.bgCardSubtitle', { defaultValue: 'Pick a built-in wallpaper, or import a local image / video as the island background' })}</div>
          </div>

          <div className="settings-card-subgroup">
            <div className="settings-card-subgroup-title">{t('settings.app.theme.builtinWallpaper', { defaultValue: 'Built-in Wallpapers' })}</div>
            <div className="settings-music-hint">{t('settings.app.theme.builtinWallpaperHint', { defaultValue: 'Choose a built-in image as island background' })}</div>
            <div className="settings-bg-gallery">
              {BUILTIN_WALLPAPERS.map((wp) => (
                <button
                  key={wp.id}
                  className={`settings-bg-gallery-item ${bgMediaType === 'image' && bgMediaPreviewUrl === wp.src ? 'active' : ''}`}
                  type="button"
                  onClick={() => handleSelectBuiltinBgImage(wp.src, wp.defaultOpacity)}
                  title={`${wp.name}${t('settings.app.theme.defaultOpacitySuffix', { defaultValue: ' (default opacity {{opacity}}%)', opacity: wp.defaultOpacity })}`}
                >
                  <img src={wp.src} alt={wp.name} className="settings-bg-gallery-img" />
                  <span className="settings-bg-gallery-name">{wp.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="settings-card-subgroup">
            <div className="settings-card-subgroup-title">{t('settings.app.theme.customImage', { defaultValue: 'Custom Image' })}</div>
            <div className="settings-music-hint">{t('settings.app.theme.customImageHint', { defaultValue: 'Select local image: jpg / png / gif / webp' })}</div>
            <div className="settings-hotkey-row" style={{ gap: 8, alignItems: 'center' }}>
              <button className="settings-hotkey-btn" type="button" onClick={() => { handleSelectBgImage().catch(() => {}); }}>
                {bgMediaType === 'image' && bgMediaPreviewUrl
                  ? t('settings.app.theme.changeImage', { defaultValue: 'Change image' })
                  : t('settings.app.theme.selectImage', { defaultValue: 'Select image' })}
              </button>
              {(bgMediaType === 'image' || bgMediaType === 'video') && (
                <button className="settings-hotkey-btn" type="button" onClick={handleClearBgImage}>
                  {t('settings.app.theme.clearBackground', { defaultValue: 'Clear background' })}
                </button>
              )}
            </div>
          </div>

          <div className="settings-card-subgroup">
            <div className="settings-card-subgroup-title">{t('settings.app.theme.customVideo', { defaultValue: 'Custom Video' })}</div>
            <div className="settings-music-hint">{t('settings.app.theme.customVideoHint', { defaultValue: 'Select a local video. Only mp4 is supported.' })}</div>
            <div className="settings-hotkey-row" style={{ gap: 8, alignItems: 'center' }}>
              <button className="settings-hotkey-btn" type="button" onClick={() => { handleSelectBgVideo().catch(() => {}); }}>
                {bgMediaType === 'video' && bgMediaPreviewUrl
                  ? t('settings.app.theme.changeVideo', { defaultValue: 'Change video' })
                  : t('settings.app.theme.selectVideo', { defaultValue: 'Select video' })}
              </button>
              {(bgMediaType === 'image' || bgMediaType === 'video') && (
                <button className="settings-hotkey-btn" type="button" onClick={handleClearBgImage}>
                  {t('settings.app.theme.clearBackground', { defaultValue: 'Clear background' })}
                </button>
              )}
            </div>
          </div>

          <div className="settings-card-subgroup">
            <div className="settings-card-subgroup-title">{t('settings.app.theme.syncDesktopWallpaperTitle', { defaultValue: 'Sync System Desktop Wallpaper' })}</div>
            <div className="settings-music-hint">{t('settings.app.theme.syncDesktopWallpaperHint', { defaultValue: 'When background image/video changes, sync it to Windows desktop wallpaper (videos use extracted cover image)' })}</div>
            <div className="settings-card-inline-row">
              <label className="settings-card-check">
                <input
                  type="checkbox"
                  checked={syncDesktopWallpaperOnBackgroundChange}
                  onChange={(event) => {
                    const next = event.target.checked;
                    setSyncDesktopWallpaperOnBackgroundChange(next);
                    window.api.storeWrite('island-bg-sync-system-wallpaper', next).catch(() => {});
                  }}
                />
                {t('settings.app.theme.syncDesktopWallpaperToggle', { defaultValue: 'Sync background changes to system desktop' })}
              </label>
            </div>
          </div>

          {bgMediaType && bgMediaPreviewUrl && (
            <div className="settings-card-subgroup">
              <div className="settings-card-subgroup-title">{t('settings.app.theme.previewLabel', { defaultValue: 'Live Preview' })}</div>
              <div className="settings-bg-preview">
                {bgMediaType === 'video' ? (
                  <video
                    key={bgMediaPreviewUrl}
                    ref={bgPreviewVideoRef}
                    src={bgMediaPreviewUrl}
                    className="settings-bg-preview-img"
                    autoPlay
                    muted={bgVideoMuted || bgVideoVolume <= 0}
                    playsInline
                    preload="auto"
                    style={{ objectFit: bgVideoFit }}
                    onLoadedMetadata={(event) => {
                      event.currentTarget.loop = false;
                      event.currentTarget.volume = Math.max(0, Math.min(1, bgVideoVolume));
                      event.currentTarget.playbackRate = Math.max(0.25, Math.min(3, bgVideoRate));
                    }}
                    onCanPlay={(event) => {
                      event.currentTarget.loop = false;
                      event.currentTarget.volume = Math.max(0, Math.min(1, bgVideoVolume));
                      event.currentTarget.playbackRate = Math.max(0.25, Math.min(3, bgVideoRate));
                      event.currentTarget.play().catch(() => {});
                    }}
                  />
                ) : (
                  <img src={bgMediaPreviewUrl} alt={t('settings.app.theme.previewAlt', { defaultValue: 'Background preview' })} className="settings-bg-preview-img" />
                )}
              </div>
            </div>
          )}
        </div>

        {bgMediaType && bgMediaPreviewUrl && (
          <div className="settings-card">
            <div className="settings-card-header">
              <div className="settings-card-title">{t('settings.app.theme.effectCardTitle', { defaultValue: 'Background Display Effect' })}</div>
              <div className="settings-card-subtitle">{t('settings.app.theme.effectCardSubtitle', { defaultValue: 'Tune the background opacity and blur' })}</div>
            </div>

            <div className="settings-card-subgroup">
              <div className="settings-card-subgroup-title">{t('settings.app.theme.opacityTitle', { defaultValue: 'Background Opacity' })}</div>
              <div className="settings-music-hint">{t('settings.app.theme.imageOpacityHint', { defaultValue: 'Background opacity (0% - 100%)' })}</div>
              <div className="settings-opacity-slider-row">
                <input
                  className="settings-opacity-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={bgImageOpacity}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    const safe = Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : 30;
                    setBgImageOpacity(safe);
                    applyBgOpacity(safe);
                    window.api.settingsPreview('store:island-bg-opacity', safe).catch(() => {});
                    if (bgOpacitySaveTimerRef.current) {
                      clearTimeout(bgOpacitySaveTimerRef.current);
                    }
                    bgOpacitySaveTimerRef.current = setTimeout(() => {
                      persistBgOpacity(safe);
                      bgOpacitySaveTimerRef.current = null;
                    }, 220);
                  }}
                  onBlur={() => {
                    if (bgOpacitySaveTimerRef.current) {
                      clearTimeout(bgOpacitySaveTimerRef.current);
                      bgOpacitySaveTimerRef.current = null;
                    }
                    persistBgOpacity(bgImageOpacity);
                  }}
                />
                <span className="settings-opacity-slider-value">{bgImageOpacity}%</span>
              </div>
            </div>

            <div className="settings-card-subgroup">
              <div className="settings-card-subgroup-title">{t('settings.app.theme.blurTitle', { defaultValue: 'Background Blur' })}</div>
              <div className="settings-music-hint">{t('settings.app.theme.imageBlurHint', { defaultValue: 'Background blur (0px - 20px)' })}</div>
              <div className="settings-opacity-slider-row">
                <input
                  className="settings-opacity-slider"
                  type="range"
                  min={0}
                  max={20}
                  step={1}
                  value={bgImageBlur}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    const safe = Number.isFinite(v) ? Math.max(0, Math.min(20, Math.round(v))) : 0;
                    setBgImageBlur(safe);
                    applyBgBlur(safe);
                    window.api.settingsPreview('store:island-bg-blur', safe).catch(() => {});
                    if (bgBlurSaveTimerRef.current) {
                      clearTimeout(bgBlurSaveTimerRef.current);
                    }
                    bgBlurSaveTimerRef.current = setTimeout(() => {
                      persistBgBlur(safe);
                      bgBlurSaveTimerRef.current = null;
                    }, 220);
                  }}
                  onBlur={() => {
                    if (bgBlurSaveTimerRef.current) {
                      clearTimeout(bgBlurSaveTimerRef.current);
                      bgBlurSaveTimerRef.current = null;
                    }
                    persistBgBlur(bgImageBlur);
                  }}
                />
                <span className="settings-opacity-slider-value">{bgImageBlur}px</span>
              </div>
            </div>
          </div>
        )}

        {bgMediaType === 'video' && bgMediaPreviewUrl && (
          <div className="settings-card">
            <div className="settings-card-header">
              <div className="settings-card-title">{t('settings.app.theme.videoCardTitle', { defaultValue: 'Video Playback' })}</div>
              <div className="settings-card-subtitle">{t('settings.app.theme.videoCardSubtitle', { defaultValue: 'Fit mode, audio and playback control for the background video' })}</div>
            </div>

            <div className="settings-card-subgroup">
              <div className="settings-card-subgroup-title">{t('settings.app.theme.videoFitHint', { defaultValue: 'Video Fit Mode' })}</div>
              <div className="settings-lyrics-source-options">
                {([
                  { value: 'cover', label: t('settings.app.theme.videoFitCover', { defaultValue: 'Cover (Crop)' }) },
                  { value: 'contain', label: t('settings.app.theme.videoFitContain', { defaultValue: 'Contain (Letterbox)' }) },
                ] as Array<{ value: 'cover' | 'contain'; label: string }>).map((opt) => (
                  <button
                    key={opt.value}
                    className={`settings-lyrics-source-btn ${bgVideoFit === opt.value ? 'active' : ''}`}
                    type="button"
                    onClick={() => {
                      setBgVideoFit(opt.value);
                      applyBgVideoFit(opt.value);
                      persistBgVideoFit(opt.value);
                      window.api.settingsPreview('store:island-bg-video-fit', opt.value).catch(() => {});
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="settings-card-subgroup">
              <div className="settings-card-subgroup-title">{t('settings.app.theme.videoAudioTitle', { defaultValue: 'Audio & Loop' })}</div>
              <div className="settings-card-inline-row">
                <label className="settings-card-check">
                  <input
                    type="checkbox"
                    checked={bgVideoMuted}
                    onChange={(event) => {
                      const next = event.target.checked;
                      setBgVideoMuted(next);
                      applyBgVideoMuted(next);
                      persistBgVideoMuted(next);
                      window.api.settingsPreview('store:island-bg-video-muted', next).catch(() => {});
                    }}
                  />
                  {t('settings.app.theme.videoMutedToggle', { defaultValue: 'Mute video playback' })}
                </label>
                <label className="settings-card-check">
                  <input
                    type="checkbox"
                    checked={bgVideoLoop}
                    onChange={(event) => {
                      const next = event.target.checked;
                      setBgVideoLoop(next);
                      applyBgVideoLoop(next);
                      persistBgVideoLoop(next);
                      window.api.settingsPreview('store:island-bg-video-loop', next).catch(() => {});
                    }}
                  />
                  {t('settings.app.theme.videoLoopToggle', { defaultValue: 'Loop video playback' })}
                </label>
              </div>
              <div className="settings-music-hint" style={{ marginTop: 4 }}>
                {t('settings.app.theme.videoVolumeHint', { defaultValue: 'Background video volume (0 - 100%). Requires unmute to take effect.' })}
              </div>
              <div className="settings-opacity-slider-row">
                <input
                  className="settings-opacity-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={Math.round(bgVideoVolume * 100)}
                  onChange={(event) => {
                    const raw = Number(event.target.value);
                    const safe = Number.isFinite(raw) ? Math.max(0, Math.min(1, raw / 100)) : 0.6;
                    setBgVideoVolume(safe);
                    applyBgVideoVolume(safe);
                    persistBgVideoVolume(safe);
                    window.api.settingsPreview('store:island-bg-video-volume', safe).catch(() => {});
                  }}
                />
                <span className="settings-opacity-slider-value">{Math.round(bgVideoVolume * 100)}%</span>
              </div>
            </div>

            <div className="settings-card-subgroup">
              <div className="settings-card-subgroup-title">{t('settings.app.theme.videoRateHint', { defaultValue: 'Playback speed' })}</div>
              <div className="settings-lyrics-source-options">
                {([
                  { value: 0.5, label: '0.5x' },
                  { value: 0.75, label: '0.75x' },
                  { value: 1, label: '1.0x' },
                  { value: 1.25, label: '1.25x' },
                  { value: 1.5, label: '1.5x' },
                  { value: 2, label: '2.0x' },
                ] as Array<{ value: number; label: string }>).map((opt) => (
                  <button
                    key={opt.value}
                    className={`settings-lyrics-source-btn ${Math.abs(bgVideoRate - opt.value) < 1e-3 ? 'active' : ''}`}
                    type="button"
                    onClick={() => {
                      const safe = Math.max(0.25, Math.min(3, opt.value));
                      setBgVideoRate(safe);
                      applyBgVideoRate(safe);
                      persistBgVideoRate(safe);
                      window.api.settingsPreview('store:island-bg-video-rate', safe).catch(() => {});
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="settings-card-subgroup">
              <div className="settings-card-subgroup-title">{t('settings.app.theme.videoPerfTitle', { defaultValue: 'Performance' })}</div>
              <div className="settings-card-inline-row">
                <label className="settings-card-check">
                  <input
                    type="checkbox"
                    checked={bgVideoHwDecode}
                    onChange={(event) => {
                      const next = event.target.checked;
                      setBgVideoHwDecode(next);
                      applyBgVideoHwDecode(next);
                      persistBgVideoHwDecode(next);
                      window.api.settingsPreview('store:island-bg-video-hw-decode', next).catch(() => {});
                    }}
                  />
                  {t('settings.app.theme.videoHwDecodeToggle', { defaultValue: 'Enable hardware decoding' })}
                </label>
              </div>
            </div>
          </div>
        )}

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.theme.islandOpacityTitle', { defaultValue: 'Island Opacity' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.theme.islandOpacityHint', { defaultValue: 'Lower value = more transparent (10% - 100%)' })}</div>
          </div>
          <div className="settings-opacity-slider-row">
            <input
              className="settings-opacity-slider"
              type="range"
              min={10}
              max={100}
              step={1}
              value={islandOpacity}
              onChange={(e) => {
                const v = Number(e.target.value);
                const safe = Number.isFinite(v) ? Math.max(10, Math.min(100, Math.round(v))) : 100;
                setIslandOpacity(safe);
                applyIslandOpacity(safe);
                window.api.settingsPreview('island:opacity', safe).catch(() => {});
                if (opacitySaveTimerRef.current) {
                  clearTimeout(opacitySaveTimerRef.current);
                }
                opacitySaveTimerRef.current = setTimeout(() => {
                  persistIslandOpacity(safe);
                  opacitySaveTimerRef.current = null;
                }, 220);
              }}
              onBlur={() => {
                if (opacitySaveTimerRef.current) {
                  clearTimeout(opacitySaveTimerRef.current);
                  opacitySaveTimerRef.current = null;
                }
                persistIslandOpacity(islandOpacity);
              }}
            />
            <span className="settings-opacity-slider-value">{islandOpacity}%</span>
          </div>

          <div className="settings-card-subgroup" style={{ marginTop: 10 }}>
            <div className="settings-card-subgroup-title">{t('settings.app.theme.autoDimTitle', { defaultValue: 'Auto-dim when idle' })}</div>
            <div className="settings-music-hint">{t('settings.app.theme.autoDimHint', { defaultValue: 'When enabled, the island opacity is reduced after no mouse interaction for the configured duration, and restores when the cursor enters' })}</div>
            <div className="settings-card-inline-row">
              <label className="settings-card-check">
                <input
                  type="checkbox"
                  checked={autoDimEnabled}
                  onChange={(event) => {
                    handleAutoDimEnabledChange(event.target.checked);
                  }}
                />
                {t('settings.app.theme.autoDimToggle', { defaultValue: 'Enable idle auto-dim' })}
              </label>
            </div>
            {autoDimEnabled && (
              <>
                <div className="settings-music-hint" style={{ marginTop: 6 }}>
                  {t('settings.app.theme.autoDimDelayHint', { defaultValue: 'Seconds before dimming on inactivity (1 - 120s)' })}
                </div>
                <div className="settings-opacity-slider-row">
                  <input
                    className="settings-opacity-slider"
                    type="range"
                    min={1}
                    max={120}
                    step={1}
                    value={autoDimDelaySec}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      const safe = Number.isFinite(v) ? Math.max(1, Math.min(120, Math.round(v))) : 10;
                      handleAutoDimDelayChange(safe);
                    }}
                  />
                  <span className="settings-opacity-slider-value">{autoDimDelaySec}s</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
