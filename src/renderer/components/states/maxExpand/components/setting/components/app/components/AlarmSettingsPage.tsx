

/**
 * @file AlarmSettingsPage.tsx
       
 */

import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

const ALARM_SOUND_ENABLED_STORE_KEY = 'alarm-sound-enabled';
const ALARM_SNOOZE_DURATION_STORE_KEY = 'alarm-snooze-duration';
const ALARM_AUTO_DISMISS_STORE_KEY = 'alarm-auto-dismiss';
const ALARM_NOTIFICATION_STORE_KEY = 'alarm-notification-enabled';

const SNOOZE_OPTIONS: number[] = [1, 3, 5, 10, 15];
const AUTO_DISMISS_OPTIONS: number[] = [1, 3, 5, 10, 0];

export function AlarmSettingsPage(): ReactElement {
  const { t } = useTranslation();
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [snoozeDuration, setSnoozeDuration] = useState<number>(5);
  const [autoDismiss, setAutoDismiss] = useState<number>(5);
  const [notificationEnabled, setNotificationEnabled] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(ALARM_SOUND_ENABLED_STORE_KEY).then((value) => {
      if (cancelled) return;
      if (typeof value === 'boolean') setSoundEnabled(value);
    }).catch(() => { });

    window.api.storeRead(ALARM_SNOOZE_DURATION_STORE_KEY).then((value) => {
      if (cancelled) return;
      if (typeof value === 'number' && Number.isFinite(value)) {
        setSnoozeDuration(Math.max(1, Math.min(30, Math.round(value))));
      }
    }).catch(() => { });

    window.api.storeRead(ALARM_AUTO_DISMISS_STORE_KEY).then((value) => {
      if (cancelled) return;
      if (typeof value === 'number' && Number.isFinite(value)) {
        setAutoDismiss(Math.max(0, Math.min(30, Math.round(value))));
      }
    }).catch(() => { });

    window.api.storeRead(ALARM_NOTIFICATION_STORE_KEY).then((value) => {
      if (cancelled) return;
      if (typeof value === 'boolean') setNotificationEnabled(value);
    }).catch(() => { });

    return () => { cancelled = true; };
  }, []);

  const handleChangeSoundEnabled = (next: boolean): void => {
    const prev = soundEnabled;
    setSoundEnabled(next);
    window.api.storeWrite(ALARM_SOUND_ENABLED_STORE_KEY, next).catch(() => { setSoundEnabled(prev); });
  };

  const handleChangeSnoozeDuration = (next: number): void => {
    const prev = snoozeDuration;
    setSnoozeDuration(next);
    window.api.storeWrite(ALARM_SNOOZE_DURATION_STORE_KEY, next).catch(() => { setSnoozeDuration(prev); });
  };

  const handleChangeAutoDismiss = (next: number): void => {
    const prev = autoDismiss;
    setAutoDismiss(next);
    window.api.storeWrite(ALARM_AUTO_DISMISS_STORE_KEY, next).catch(() => { setAutoDismiss(prev); });
  };

  const handleChangeNotificationEnabled = (next: boolean): void => {
    const prev = notificationEnabled;
    setNotificationEnabled(next);
    window.api.storeWrite(ALARM_NOTIFICATION_STORE_KEY, next).catch(() => { setNotificationEnabled(prev); });
  };

  return (
    <div className="max-expand-settings-section">
      <div className="settings-cards">
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.alarm.sound.title', { defaultValue: 'Alarm Sound' })}</div>
            <div className="settings-card-subtitle">{t('settings.alarm.sound.hint', { defaultValue: 'Play a sound effect when the alarm goes off.' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => handleChangeSoundEnabled(e.target.checked)}
              />
              {t('settings.alarm.sound.toggle', { defaultValue: 'Enable alarm sound' })}
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.alarm.notification.title', { defaultValue: 'System Notification' })}</div>
            <div className="settings-card-subtitle">{t('settings.alarm.notification.hint', { defaultValue: 'Send a system notification when the alarm triggers.' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={notificationEnabled}
                onChange={(e) => handleChangeNotificationEnabled(e.target.checked)}
              />
              {t('settings.alarm.notification.toggle', { defaultValue: 'Enable system notification' })}
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.alarm.snooze.title', { defaultValue: 'Snooze Duration' })}</div>
            <div className="settings-card-subtitle">{t('settings.alarm.snooze.hint', { defaultValue: 'Minutes to wait before re-alerting after snooze.' })}</div>
          </div>
          <div className="settings-lyrics-source-options">
            {SNOOZE_OPTIONS.map((value) => (
              <button
                key={value}
                className={`settings-lyrics-source-btn ${snoozeDuration === value ? 'active' : ''}`}
                type="button"
                onClick={() => handleChangeSnoozeDuration(value)}
              >
                {t(`settings.alarm.snooze.options.${value}`, { defaultValue: `${value} min` })}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.alarm.autoDismiss.title', { defaultValue: 'Auto Dismiss' })}</div>
            <div className="settings-card-subtitle">{t('settings.alarm.autoDismiss.hint', { defaultValue: 'Minutes before the alarm auto-dismisses. Select Never for manual dismissal.' })}</div>
          </div>
          <div className="settings-lyrics-source-options">
            {AUTO_DISMISS_OPTIONS.map((value) => (
              <button
                key={value}
                className={`settings-lyrics-source-btn ${autoDismiss === value ? 'active' : ''}`}
                type="button"
                onClick={() => handleChangeAutoDismiss(value)}
              >
                {value === 0
                  ? t('settings.alarm.autoDismiss.never', { defaultValue: 'Never' })
                  : t(`settings.alarm.autoDismiss.options.${value}`, { defaultValue: `${value} min` })}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
