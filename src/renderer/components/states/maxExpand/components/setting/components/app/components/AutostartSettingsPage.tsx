

/**
 * @file AutostartSettingsPage.tsx
       
 */

import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { AppSettingsSectionProps } from './types';

type AutostartSettingsPageProps = Pick<AppSettingsSectionProps, 'autostartMode' | 'setAutostartMode'>;

export function AutostartSettingsPage({ autostartMode, setAutostartMode }: AutostartSettingsPageProps): ReactElement {
  const { t } = useTranslation();
  const [clearLogsStatus, setClearLogsStatus] = useState<'idle' | 'clearing' | string>('idle');
  const clearLogsResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (clearLogsResetTimerRef.current) {
        clearTimeout(clearLogsResetTimerRef.current);
        clearLogsResetTimerRef.current = null;
      }
    };
  }, []);

  const scheduleClearLogsStatusReset = (): void => {
    if (clearLogsResetTimerRef.current) {
      clearTimeout(clearLogsResetTimerRef.current);
    }
    clearLogsResetTimerRef.current = setTimeout(() => {
      setClearLogsStatus('idle');
      clearLogsResetTimerRef.current = null;
    }, 3000);
  };

  return (
    <div className="max-expand-settings-section">
      <div className="settings-cards">
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.labels.autostart', { defaultValue: 'Utilities' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.autostart.toolsHint', { defaultValue: 'Common app actions and log tools' })}</div>
          </div>
          <div className="settings-hotkey-row" style={{ gap: 8 }}>
            <button className="settings-hotkey-btn" type="button" onClick={() => { window.api.quitApp(); }}>{t('settings.app.autostart.quit', { defaultValue: 'Quit Capsule' })}</button>
            <button className="settings-hotkey-btn" type="button" onClick={() => { window.api.restartApp().catch(() => { }); }}>{t('settings.app.autostart.restart', { defaultValue: 'Restart Capsule' })}</button>
            <button className="settings-hotkey-btn" type="button" onClick={() => { window.api.openLogsFolder().catch(() => { }); }}>{t('settings.app.autostart.openLogs', { defaultValue: 'Open logs folder' })}</button>
            <button
              className="settings-hotkey-btn"
              type="button"
              disabled={clearLogsStatus === 'clearing'}
              onClick={() => {
                setClearLogsStatus('clearing');
                window.api.clearLogsCache().then((res) => {
                  if (res.success) {
                    const kb = (res.freedBytes / 1024).toFixed(1);
                    setClearLogsStatus(t('settings.app.autostart.logsCleared', { defaultValue: 'Cleared {{kb}} KB', kb }));
                  } else {
                    setClearLogsStatus(t('settings.app.autostart.logsClearFailed', { defaultValue: 'Clear failed' }));
                  }
                  scheduleClearLogsStatusReset();
                }).catch(() => {
                  setClearLogsStatus(t('settings.app.autostart.logsClearFailed', { defaultValue: 'Clear failed' }));
                  scheduleClearLogsStatusReset();
                });
              }}
            >
              {clearLogsStatus === 'clearing'
                ? t('settings.app.autostart.logsClearing', { defaultValue: 'Clearing...' })
                : clearLogsStatus === 'idle'
                  ? t('settings.app.autostart.clearLogs', { defaultValue: 'Clear log cache' })
                  : clearLogsStatus}
            </button>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.autostart.title', { defaultValue: 'Auto Start' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.autostart.hint', { defaultValue: 'Configure startup behavior on system login' })}</div>
          </div>
          <div className="settings-lyrics-source-options">
            {([
              { value: 'disabled', label: t('settings.app.autostart.options.disabled', { defaultValue: 'Disabled' }) },
              { value: 'enabled', label: t('settings.app.autostart.options.enabled', { defaultValue: 'Enabled' }) },
              { value: 'high-priority', label: t('settings.app.autostart.options.highPriority', { defaultValue: 'High Priority' }) },
            ] as Array<{ value: 'disabled' | 'enabled' | 'high-priority'; label: string }>).map((opt) => (
              <button
                key={opt.value}
                className={`settings-lyrics-source-btn ${autostartMode === opt.value ? 'active' : ''}`}
                type="button"
                onClick={() => {
                  setAutostartMode(opt.value);
                  window.api.autostartSet(opt.value).catch(() => { });
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="settings-music-hint">
            {autostartMode === 'disabled' && t('settings.app.autostart.status.disabled', { defaultValue: 'Auto start is disabled.' })}
            {autostartMode === 'enabled' && t('settings.app.autostart.status.enabled', { defaultValue: 'Capsule will start on login.' })}
            {autostartMode === 'high-priority' && t('settings.app.autostart.status.highPriority', { defaultValue: 'Starts with higher priority for faster load.' })}
          </div>
        </div>
      </div>
    </div>
  );
}
