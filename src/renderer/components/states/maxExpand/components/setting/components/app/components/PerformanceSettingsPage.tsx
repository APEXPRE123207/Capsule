

/**
 * @file PerformanceSettingsPage.tsx
       
 */

import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import useIslandStore from '../../../../../../../../store/slices';
import { SvgIcon } from '../../../../../../../../utils/SvgIcon';
import {
  MAXEXPAND_PERFORMANCE_MODE_STORE_KEY,
  cacheMaxExpandPerformanceModeEnabled,
  normalizeMaxExpandPerformanceModeEnabled,
  readCachedMaxExpandPerformanceModeEnabled,
} from '../../../utils/performanceSettings';
import { preloadMaxExpandContentEager } from '../../../../../maxExpandContentEagerLoader';

const DISABLE_FRAME_RATE_LIMIT_STORE_KEY = 'disable-frame-rate-limit';

export function PerformanceSettingsPage(): ReactElement {
  const { t } = useTranslation();
  const setNotification = useIslandStore((s) => s.setNotification);
  const [performanceModeEnabled, setPerformanceModeEnabled] = useState(readCachedMaxExpandPerformanceModeEnabled);
  const [disableFrameRateLimit, setDisableFrameRateLimit] = useState(false);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(MAXEXPAND_PERFORMANCE_MODE_STORE_KEY).then((value) => {
      if (cancelled) return;
      const enabled = normalizeMaxExpandPerformanceModeEnabled(value);
      cacheMaxExpandPerformanceModeEnabled(enabled);
      setPerformanceModeEnabled(enabled);
    }).catch(() => { });
    const unsubscribe = window.api.onSettingsChanged((channel: string, value: unknown) => {
      if (cancelled) return;
      if (channel === `store:${MAXEXPAND_PERFORMANCE_MODE_STORE_KEY}`) {
        const enabled = normalizeMaxExpandPerformanceModeEnabled(value);
        cacheMaxExpandPerformanceModeEnabled(enabled);
        setPerformanceModeEnabled(enabled);
      }
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(DISABLE_FRAME_RATE_LIMIT_STORE_KEY).then((value) => {
      if (cancelled) return;
      setDisableFrameRateLimit(value === true);
    }).catch(() => { });
    return () => { cancelled = true; };
  }, []);

  const handlePerformanceModeChange = (enabled: boolean): void => {
    setPerformanceModeEnabled(enabled);
    cacheMaxExpandPerformanceModeEnabled(enabled);
    if (!enabled) preloadMaxExpandContentEager();
    window.api.storeWrite(MAXEXPAND_PERFORMANCE_MODE_STORE_KEY, enabled).catch(() => { });
    window.api.settingsPreview(`store:${MAXEXPAND_PERFORMANCE_MODE_STORE_KEY}`, enabled).catch(() => { });
    window.dispatchEvent(new CustomEvent('maxexpand-performance-mode-changed', { detail: enabled }));
  };

  const handleDisableFrameRateLimitChange = (enabled: boolean): void => {
    setDisableFrameRateLimit(enabled);
    window.api.storeWrite(DISABLE_FRAME_RATE_LIMIT_STORE_KEY, enabled).catch(() => { });

    const restartRequiredNotification = {
      title: t('settings.app.notifications.configChanged.title', { defaultValue: 'Configuration Changed' }),
      body: t('settings.app.performance.frameRateLimitRestartHint', { defaultValue: 'Frame rate limit setting has changed. Restart to apply.' }),
      icon: SvgIcon.SETTING,
      type: 'restart-required',
    } as const;

    setNotification(restartRequiredNotification);
    window.api.settingsPreview('notification:show', restartRequiredNotification).catch(() => { });
  };

  return (
    <div className="max-expand-settings-section settings-performance-page-panel">
      <div className="settings-cards">
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.performance.modeTitle', { defaultValue: 'Enable Performance Mode' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.performance.modeHint', { defaultValue: 'When enabled, MaxExpand lazily loads pages on first entry to reduce initial switching lag. When disabled, it uses the previous eager loading behavior.' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={performanceModeEnabled}
                onChange={(event) => handlePerformanceModeChange(event.target.checked)}
              />
              <span>{t('settings.app.performance.modeToggle', { defaultValue: 'Enable performance mode' })}</span>
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.performance.frameRateLimitTitle', { defaultValue: 'Disable Frame Rate Limit' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.performance.frameRateLimitHint', { defaultValue: 'When enabled, removes the Chromium frame rate cap. Suitable for high refresh rate displays. Requires app restart to take effect.' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={disableFrameRateLimit}
                onChange={(event) => handleDisableFrameRateLimitChange(event.target.checked)}
              />
              <span>{t('settings.app.performance.frameRateLimitToggle', { defaultValue: 'Disable frame rate limit' })}</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
