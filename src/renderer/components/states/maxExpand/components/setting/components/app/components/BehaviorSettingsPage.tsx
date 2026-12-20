

/**
 * @file BehaviorSettingsPage.tsx
       
 */

import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import useIslandStore from '../../../../../../../../store/slices';
import { SvgIcon } from '../../../../../../../../utils/SvgIcon';
import type { AppSettingsSectionProps } from './types';
import type { IslandShapeMode } from '../../../../../../../../store/types';

type HoverScreenshotMode = 'region' | 'display';

const HOVER_SCREENSHOT_MODE_STORE_KEY = 'hover-screenshot-mode';

type BehaviorSettingsPageProps = Pick<
  AppSettingsSectionProps,
  'expandLeaveIdle' | 'setExpandLeaveIdle' | 'maxExpandLeaveIdle' | 'setMaxExpandLeaveIdle'
>;

export function BehaviorSettingsPage({
  expandLeaveIdle,
  setExpandLeaveIdle,
  maxExpandLeaveIdle,
  setMaxExpandLeaveIdle,
}: BehaviorSettingsPageProps): ReactElement {
  const { t } = useTranslation();
  const setNotification = useIslandStore((s) => s.setNotification);

  const [standaloneWindowMode, setStandaloneWindowMode] = useState<'integrated' | 'standalone'>('integrated');
  const [hoverScreenshotMode, setHoverScreenshotMode] = useState<HoverScreenshotMode>('region');
  const [idleClickExpand, setIdleClickExpand] = useState<boolean>(false);
  const [shapeMode, setShapeMode] = useState<IslandShapeMode>('notch');

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead('standalone-window-mode').then((data) => {
      if (cancelled) return;
      if (data === 'standalone') {
        setStandaloneWindowMode('standalone');
        return;
      }
      window.api.storeRead('countdown-window-mode').then((legacyData) => {
        if (cancelled) return;
        if (legacyData === 'standalone') setStandaloneWindowMode('standalone');
      }).catch(() => { });
    }).catch(() => { });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    window.api.idleClickExpandGet().then((v) => {
      if (cancelled) return;
      setIdleClickExpand(v);
    }).catch(() => { });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    window.api.shapeModeGet().then((v) => {
      if (cancelled) return;
      setShapeMode(v === 'notch' || v === 'pill' ? v : 'notch');
    }).catch(() => { });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const unsub = window.api.onSettingsChanged((channel, value) => {
      if (channel === 'island:shape-mode') {
        setShapeMode(value === 'notch' || value === 'pill' ? value : 'notch');
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(HOVER_SCREENSHOT_MODE_STORE_KEY).then((data) => {
      if (cancelled) return;
      if (data === 'display') {
        setHoverScreenshotMode('display');
        return;
      }
      setHoverScreenshotMode('region');
    }).catch(() => {
      if (cancelled) return;
      setHoverScreenshotMode('region');
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleStandaloneWindowModeChange = (mode: 'integrated' | 'standalone'): void => {
    setStandaloneWindowMode(mode);
    window.api.storeWrite('standalone-window-mode', mode).catch(() => { });

    const restartRequiredNotification = {
      title: t('settings.app.notifications.configChanged.title', { defaultValue: 'Configuration Changed' }),
      body: t('settings.app.notifications.configChanged.body', { defaultValue: 'Standalone window mode setting has changed.' }),
      icon: SvgIcon.SETTING,
      type: 'restart-required',
    } as const;

    setNotification(restartRequiredNotification);
    window.api.settingsPreview('notification:show', restartRequiredNotification).catch(() => { });
  };

  const handleHoverScreenshotModeChange = (mode: HoverScreenshotMode): void => {
    setHoverScreenshotMode(mode);
    window.api.storeWrite(HOVER_SCREENSHOT_MODE_STORE_KEY, mode).catch(() => { });
  };

  const handleShapeModeChange = (mode: IslandShapeMode): void => {
    setShapeMode(mode);
    window.api.shapeModeSet(mode).catch(() => { });
  };

  return (
    <div className="max-expand-settings-section">
      <div className="settings-cards">
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.behavior.shapeModeTitle', { defaultValue: 'Island Shape' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.behavior.shapeModeHint', { defaultValue: 'Switch the island\'s appearance: Notch pins to the top of the screen, Pill is an oval floating shape' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="radio"
                name="island-shape-mode"
                checked={shapeMode === 'notch'}
                onChange={() => {
                  handleShapeModeChange('notch');
                }}
              />
              {t('settings.app.behavior.shapeModeNotch', { defaultValue: 'Notch' })}
            </label>
            <label className="settings-card-check">
              <input
                type="radio"
                name="island-shape-mode"
                checked={shapeMode === 'pill'}
                onChange={() => {
                  handleShapeModeChange('pill');
                }}
              />
              {t('settings.app.behavior.shapeModePill', { defaultValue: 'Pill' })}
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.behavior.mouseLeaveTitle', { defaultValue: 'Auto collapse on mouse leave' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.behavior.mouseLeaveHint', { defaultValue: 'Collapse when cursor leaves island area' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={expandLeaveIdle}
                onChange={(e) => {
                  setExpandLeaveIdle(e.target.checked);
                  window.api.expandMouseleaveIdleSet(e.target.checked).catch(() => { });
                }}
              />
              {t('settings.app.behavior.expandLeaveToggle', { defaultValue: 'Collapse from Expand state on mouse leave' })}
            </label>
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={maxExpandLeaveIdle}
                onChange={(e) => {
                  setMaxExpandLeaveIdle(e.target.checked);
                  window.api.maxexpandMouseleaveIdleSet(e.target.checked).catch(() => { });
                }}
              />
              {t('settings.app.behavior.maxExpandLeaveToggle', { defaultValue: 'Collapse from MaxExpand state on mouse leave' })}
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.behavior.idleClickExpandTitle', { defaultValue: 'Click to expand from idle' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.behavior.idleClickExpandHint', { defaultValue: 'When enabled, hovering over Dynamic Island will not auto-expand. Click to expand instead; later interactions stay the same.' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={idleClickExpand}
                onChange={(e) => {
                  setIdleClickExpand(e.target.checked);
                  window.api.idleClickExpandSet(e.target.checked).catch(() => { });
                }}
              />
              {t('settings.app.behavior.idleClickExpandToggle', { defaultValue: 'Click to expand in idle state (disable hover auto-expand)' })}
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.behavior.windowModeTitle', { defaultValue: 'Standalone Window Mode' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.behavior.windowModeHint', { defaultValue: 'When enabled, Todo, Countdown, and Settings open in a standalone window instead of inside the Dynamic Island' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="radio"
                name="standalone-window-mode"
                checked={standaloneWindowMode === 'integrated'}
                onChange={() => {
                  handleStandaloneWindowModeChange('integrated');
                }}
              />
              {t('settings.app.behavior.integratedMode', { defaultValue: 'Embedded in Dynamic Island' })}
            </label>
            <label className="settings-card-check">
              <input
                type="radio"
                name="standalone-window-mode"
                checked={standaloneWindowMode === 'standalone'}
                onChange={() => {
                  handleStandaloneWindowModeChange('standalone');
                }}
              />
              {t('settings.app.behavior.standaloneMode', { defaultValue: 'Standalone window' })}
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.behavior.hoverScreenshotModeTitle', { defaultValue: 'Hover screenshot button mode' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.behavior.hoverScreenshotModeHint', { defaultValue: 'Configure hover screenshot button to trigger area screenshot or display screenshot' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="radio"
                name="hover-screenshot-mode"
                checked={hoverScreenshotMode === 'region'}
                onChange={() => {
                  handleHoverScreenshotModeChange('region');
                }}
              />
              {t('settings.app.behavior.hoverScreenshotModeRegion', { defaultValue: 'Area screenshot' })}
            </label>
            <label className="settings-card-check">
              <input
                type="radio"
                name="hover-screenshot-mode"
                checked={hoverScreenshotMode === 'display'}
                onChange={() => {
                  handleHoverScreenshotModeChange('display');
                }}
              />
              {t('settings.app.behavior.hoverScreenshotModeDisplay', { defaultValue: 'Display screenshot' })}
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
