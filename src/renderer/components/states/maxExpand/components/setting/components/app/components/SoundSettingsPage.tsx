

/**
 * @file SoundSettingsPage.tsx
       
 */

import { useEffect, useState, type ChangeEvent, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ALARM_SOUND_VOLUME_STORE_KEY,
  clampVolume,
  EFFECT_SOUND_VOLUME_STORE_KEY,
  GLOBAL_SOUND_VOLUME_STORE_KEY,
} from '../../../../../../../../utils/audio/volume';

function toPercent(volume: number): number {
  return Math.round(clampVolume(volume) * 100);
}

function fromPercent(percent: number): number {
  return clampVolume(percent / 100);
}

export function SoundSettingsPage(): ReactElement {
  const { t } = useTranslation();
  const [globalVolumePercent, setGlobalVolumePercent] = useState(100);
  const [alarmVolumePercent, setAlarmVolumePercent] = useState(100);
  const [effectVolumePercent, setEffectVolumePercent] = useState(100);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(GLOBAL_SOUND_VOLUME_STORE_KEY).then((value) => {
      if (cancelled || typeof value !== 'number') return;
      setGlobalVolumePercent(toPercent(value));
    }).catch(() => { });
    window.api.storeRead(ALARM_SOUND_VOLUME_STORE_KEY).then((value) => {
      if (cancelled || typeof value !== 'number') return;
      setAlarmVolumePercent(toPercent(value));
    }).catch(() => { });
    window.api.storeRead(EFFECT_SOUND_VOLUME_STORE_KEY).then((value) => {
      if (cancelled || typeof value !== 'number') return;
      setEffectVolumePercent(toPercent(value));
    }).catch(() => { });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleChangeVolume = (
    setter: (next: number) => void,
    storeKey: string,
  ) => (event: ChangeEvent<HTMLInputElement>): void => {
    const percent = Math.max(0, Math.min(100, Number(event.target.value) || 0));
    setter(percent);
    void window.api.storeWrite(storeKey, fromPercent(percent));
  };

  return (
    <div className="settings-sound-page-panel">
      <div className="settings-cards">
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.sound.global.title', { defaultValue: 'Global Volume' })}</div>
            <div className="settings-card-subtitle">{t('settings.sound.global.hint', { defaultValue: 'Controls the overall output for alarms and effects.' })}</div>
          </div>
          <div className="settings-opacity-slider-row">
            <input
              className="settings-opacity-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              value={globalVolumePercent}
              onChange={handleChangeVolume(setGlobalVolumePercent, GLOBAL_SOUND_VOLUME_STORE_KEY)}
            />
            <span className="settings-opacity-slider-value">{globalVolumePercent}%</span>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.sound.alarmVolume.title', { defaultValue: 'Alarm Volume' })}</div>
            <div className="settings-card-subtitle">{t('settings.sound.alarmVolume.hint', { defaultValue: 'Only affects alarm ringing and ringtone preview volume.' })}</div>
          </div>
          <div className="settings-opacity-slider-row">
            <input
              className="settings-opacity-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              value={alarmVolumePercent}
              onChange={handleChangeVolume(setAlarmVolumePercent, ALARM_SOUND_VOLUME_STORE_KEY)}
            />
            <span className="settings-opacity-slider-value">{alarmVolumePercent}%</span>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.sound.effectVolume.title', { defaultValue: 'Effect Volume' })}</div>
            <div className="settings-card-subtitle">{t('settings.sound.effectVolume.hint', { defaultValue: 'Affects STT trigger sound and Mokugyo strike sound.' })}</div>
          </div>
          <div className="settings-opacity-slider-row">
            <input
              className="settings-opacity-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              value={effectVolumePercent}
              onChange={handleChangeVolume(setEffectVolumePercent, EFFECT_SOUND_VOLUME_STORE_KEY)}
            />
            <span className="settings-opacity-slider-value">{effectVolumePercent}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
