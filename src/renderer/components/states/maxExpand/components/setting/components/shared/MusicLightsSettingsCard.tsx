/*
 * Capsule - Dynamic Island for Windows.
 */



import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MUSIC_LIGHT_COLOR_OPTIONS,
  MUSIC_LIGHT_EFFECT_OPTIONS,
  persistMusicLightColorMode,
  persistMusicLightEffect,
} from '../../../../../../../utils/musicLights';
import { useMusicLightSettings } from '../../../../../../hooks/useMusicLights';

export function MusicLightsSettingsCard(): ReactElement {
  const { t } = useTranslation();
  const musicLights = useMusicLightSettings();
  const activeEffect = MUSIC_LIGHT_EFFECT_OPTIONS.find((opt) => opt.value === musicLights.effectMode);

  return (
    <div className="settings-card">
      <div className="settings-card-header">
        <div className="settings-card-title">
          {t('settings.app.theme.musicOuterGlowTitle', { defaultValue: 'Music Light Effects' })}
        </div>
        <div className="settings-card-subtitle">
          {t('settings.app.theme.musicOuterGlowHint', {
            defaultValue: 'Choose how the island border lights up and reacts to your music.',
          })}
        </div>
      </div>

      <div className="settings-card-subgroup">
        <div className="settings-card-subgroup-title">Effect Style</div>
        <div className="settings-lyrics-source-options" style={{ marginTop: 6 }}>
          {MUSIC_LIGHT_EFFECT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              title={opt.desc}
              className={`settings-lyrics-source-btn ${musicLights.effectMode === opt.value ? 'active' : ''}`}
              onClick={() => persistMusicLightEffect(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {activeEffect && (
          <div className="settings-music-hint" style={{ marginTop: 6 }}>
            {activeEffect.desc}
          </div>
        )}
      </div>

      <div className="settings-card-subgroup" style={{ marginTop: 12 }}>
        <div className="settings-card-subgroup-title">
          {t('settings.app.theme.musicLightColorTitle', { defaultValue: 'Light Color Mode' })}
        </div>
        <div className="settings-music-hint">
          {t('settings.app.theme.musicLightColorHint', {
            defaultValue: 'Applies to border bars, bass glow, orbit ring, ambient wave, and equalizer.',
          })}
        </div>
        <div className="settings-lyrics-source-options" style={{ marginTop: 6 }}>
          {MUSIC_LIGHT_COLOR_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`settings-lyrics-source-btn ${musicLights.colorMode === opt.value ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              onClick={() => persistMusicLightColorMode(opt.value)}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: opt.swatch,
                  border: '1px solid rgba(255, 255, 255, 0.35)',
                  flexShrink: 0,
                }}
              />
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
