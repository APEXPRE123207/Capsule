

/**
 * @file LayoutPreviewSettingsPage.tsx
       
 */

import { useShallow } from 'zustand/react/shallow';
import type { ReactElement } from 'react';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useIslandStore from '../../../../../../../../store/slices';
import { SilkyWave } from '../../../../../../hover/pages/lyric/components/SilkyWave';
import { MusicBgWavePreview } from '../preview/MusicBgWavePreview';
import { HOVER_MUSIC_BG_STYLE_STORE_KEY } from '../../../config/settingsTabConfig';
import type { AppSettingsSectionProps } from './types';

type HoverMusicBgStyle = 'silky' | 'wave';

type LayoutPreviewSettingsPageProps = Pick<AppSettingsSectionProps, 'layoutConfig' | 'OverviewPreviewComponent' | 'overviewWidgetOptions' | 'overviewClockStyleOptions' | 'updateLayout' | 'updateClockStyle' | 'updateGradientColor'>;

export function LayoutPreviewSettingsPage({
  layoutConfig,
  OverviewPreviewComponent,
  overviewWidgetOptions,
  overviewClockStyleOptions,
  updateLayout,
  updateClockStyle,
  updateGradientColor,
}: LayoutPreviewSettingsPageProps): ReactElement {
  const { t } = useTranslation();
  const OverviewPreview = OverviewPreviewComponent;
  const { dominantColor } = useIslandStore(useShallow((store) => ({
    dominantColor: store.dominantColor,
  })));
  const [bgStyle, setBgStyle] = useState<HoverMusicBgStyle>('silky');

  useEffect(() => {
    window.api.storeRead(HOVER_MUSIC_BG_STYLE_STORE_KEY).then((v) => {
      if (v === 'silky' || v === 'wave') setBgStyle(v);
    }).catch(() => { });
  }, []);

  const handleStyleChange = useCallback((style: HoverMusicBgStyle) => {
    setBgStyle(style);
    window.api.storeWrite(HOVER_MUSIC_BG_STYLE_STORE_KEY, style).catch(() => { });
  }, []);

  const waveColor = dominantColor ?? [100, 180, 255];

  return (
    <div className="max-expand-settings-section">
      <div className="settings-cards">
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.layout.previewTitle', { defaultValue: 'Overview Layout Preview' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.layout.previewHint', { defaultValue: 'Live preview of the Expand-state island with the chosen widgets.' })}</div>
          </div>
          <div className="settings-island-preview-wrap">
            <div className="settings-island-shell" key={`${layoutConfig.left}-${layoutConfig.right}`}>
              <OverviewPreview layoutConfig={layoutConfig} />
            </div>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.layout.widgetPickerTitle', { defaultValue: 'Widget Slots' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.layout.widgetPickerHint', { defaultValue: 'Pick the widget for each side. Changes are saved automatically.' })}</div>
          </div>
          <div className="settings-layout-controls">
            <div className="settings-layout-control">
              <span className="settings-layout-control-label">{t('settings.app.layout.leftWidget', { defaultValue: 'Left Widget' })}</span>
              <div className="settings-layout-options">
                {overviewWidgetOptions.map((opt) => (
                  <button
                    key={opt.value}
                    className={`settings-layout-btn ${layoutConfig.left === opt.value ? 'active' : ''}`}
                    type="button"
                    onClick={() => updateLayout('left', opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="settings-layout-control">
              <span className="settings-layout-control-label">{t('settings.app.layout.rightWidget', { defaultValue: 'Right Widget' })}</span>
              <div className="settings-layout-options">
                {overviewWidgetOptions.map((opt) => (
                  <button
                    key={opt.value}
                    className={`settings-layout-btn ${layoutConfig.right === opt.value ? 'active' : ''}`}
                    type="button"
                    onClick={() => updateLayout('right', opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="settings-layout-control">
              <span className="settings-layout-control-label">{t('settings.app.layout.clockStyleTitle', { defaultValue: 'Center Clock Style' })}</span>
              <div className="settings-layout-options">
                {overviewClockStyleOptions.map((opt) => (
                  <button
                    key={opt.value}
                    className={`settings-layout-btn ${layoutConfig.clockStyle === opt.value ? 'active' : ''}`}
                    type="button"
                    onClick={() => updateClockStyle(opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="settings-layout-gradient-editor">
                <span className="settings-layout-control-label settings-layout-gradient-title">
                  {t('settings.app.layout.gradientEditorTitle', { defaultValue: 'Gradient Color Editor' })}
                </span>
                <div className="settings-layout-gradient-pickers">
                  <label className="settings-layout-gradient-item">
                    <span>{t('settings.app.layout.gradientBaseColor', { defaultValue: 'Base Color' })}</span>
                    <input
                      type="color"
                      value={layoutConfig.gradientColors.middle}
                      onChange={(e) => updateGradientColor(e.target.value)}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.layout.musicBgTitle', { defaultValue: 'Hover Music Background Style' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.layout.musicBgHint', { defaultValue: 'Preview and select the background wave effect style for the Hover state song interface.' })}</div>
          </div>
          <div className="settings-music-bg-preview-row">
            <div className={`settings-music-bg-preview-item ${bgStyle === 'silky' ? 'active' : ''}`} onClick={() => handleStyleChange('silky')}>
              <div className="settings-music-bg-preview-canvas-wrap">
                <SilkyWave color={waveColor} playing />
              </div>
              <span className="settings-music-bg-preview-name">{t('settings.app.layout.musicBgSilky', { defaultValue: 'Silky Wave' })}</span>
            </div>
            <div className={`settings-music-bg-preview-item ${bgStyle === 'wave' ? 'active' : ''}`} onClick={() => handleStyleChange('wave')}>
              <div className="settings-music-bg-preview-canvas-wrap">
                <MusicBgWavePreview color={waveColor} playing />
              </div>
              <span className="settings-music-bg-preview-name">{t('settings.app.layout.musicBgWave', { defaultValue: 'Audio Wave' })}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
