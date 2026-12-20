

import { useEffect, useState, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { NOTIFICATION_SOUND_ENABLED_STORE_KEY } from '../../../../../../../../utils/audio/notificationSound';

const AGENT_NOTIFICATION_ENABLED_STORE_KEY = 'agent-notification-enabled';

export function NotificationSettingsPage(): ReactElement {
  const { t } = useTranslation();
  const [notificationSoundEnabled, setNotificationSoundEnabled] = useState<boolean>(true);
  const [agentNotificationEnabled, setAgentNotificationEnabled] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(NOTIFICATION_SOUND_ENABLED_STORE_KEY).then((value) => {
      if (cancelled) return;
      if (typeof value === 'boolean') setNotificationSoundEnabled(value);
    }).catch(() => { });
    window.api.storeRead(AGENT_NOTIFICATION_ENABLED_STORE_KEY).then((value) => {
      if (cancelled) return;
      if (typeof value === 'boolean') setAgentNotificationEnabled(value);
    }).catch(() => { });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleChangeNotificationSoundEnabled = (next: boolean): void => {
    const prev = notificationSoundEnabled;
    setNotificationSoundEnabled(next);
    window.api.storeWrite(NOTIFICATION_SOUND_ENABLED_STORE_KEY, next).catch(() => {
      setNotificationSoundEnabled(prev);
    });
  };

  const handleChangeAgentNotificationEnabled = (next: boolean): void => {
    const prev = agentNotificationEnabled;
    setAgentNotificationEnabled(next);
    window.api.storeWrite(AGENT_NOTIFICATION_ENABLED_STORE_KEY, next).catch(() => {
      setAgentNotificationEnabled(prev);
    });
  };

  return (
    <div className="max-expand-settings-section">
      <div className="settings-cards settings-notification-page-panel">
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.notification.sound.title', { defaultValue: 'Notification Sound' })}</div>
            <div className="settings-card-subtitle">{t('settings.notification.sound.hint', { defaultValue: 'Play a one-shot sound when a notification is triggered.' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={notificationSoundEnabled}
                onChange={(e) => handleChangeNotificationSoundEnabled(e.target.checked)}
              />
              {t('settings.notification.sound.toggle', { defaultValue: 'Enable Notification Sound' })}
            </label>
          </div>
        </div>
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.notification.agentNotification.title', { defaultValue: 'Agent Launch Notification' })}</div>
            <div className="settings-card-subtitle">{t('settings.notification.agentNotification.hint', { defaultValue: 'Show a Dynamic Island notification when a desktop agent starts or stops.' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={agentNotificationEnabled}
                onChange={(e) => handleChangeAgentNotificationEnabled(e.target.checked)}
              />
              {t('settings.notification.agentNotification.toggle', { defaultValue: 'Enable Agent Launch Notification' })}
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
