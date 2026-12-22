

/**
 * @file HideProcessSettingsPage.tsx
       
 */

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { AppSettingsSectionProps } from './types';

type HideProcessSettingsPageProps = Pick<
  AppSettingsSectionProps,
  | 'hideProcessFilter'
  | 'setHideProcessFilter'
  | 'refreshRunningProcesses'
  | 'hideProcessLoading'
  | 'hideProcessList'
  | 'toggleHideProcess'
  | 'runningProcesses'
  | 'hideProcessKeyword'
  | 'autoHideFullscreenWindows'
  | 'setAutoHideFullscreenWindows'
>;

export function HideProcessSettingsPage({
  hideProcessFilter,
  setHideProcessFilter,
  refreshRunningProcesses,
  hideProcessLoading,
  hideProcessList,
  toggleHideProcess,
  runningProcesses,
  hideProcessKeyword,
  autoHideFullscreenWindows,
  setAutoHideFullscreenWindows,
}: HideProcessSettingsPageProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className="max-expand-settings-section">
      <div className="settings-cards">
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.hideProcess.fullscreenTitle', { defaultValue: 'Auto Hide in Fullscreen' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.hideProcess.fullscreenHint', { defaultValue: 'Automatically hide Dynamic Island when any window enters fullscreen, then show it again after fullscreen exits.' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={autoHideFullscreenWindows}
                onChange={(event) => setAutoHideFullscreenWindows(event.target.checked)}
              />
              <span>{t('settings.app.hideProcess.fullscreenToggle', { defaultValue: 'Enable fullscreen window auto hide' })}</span>
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.hideProcess.title', { defaultValue: 'Hidden Window Management' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.hideProcess.hint', { defaultValue: 'When blacklisted process windows are focused, Dynamic Island hides automatically.' })}</div>
          </div>
          <div className="settings-hide-selected">
            {hideProcessList.length === 0 ? (
              <span className="settings-hide-selected-empty">{t('settings.app.hideProcess.empty', { defaultValue: 'No hidden windows' })}</span>
            ) : hideProcessList.map((name) => (
              <button
                key={name}
                className="settings-hide-selected-item"
                type="button"
                onClick={() => toggleHideProcess(name)}
                title={t('settings.app.hideProcess.removeWindow', { defaultValue: 'Remove this window' })}
              >
                {name} ×
              </button>
            ))}
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.hideProcess.runningTitle', { defaultValue: 'Currently Running Windows' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.hideProcess.runningHint', { defaultValue: 'Click a row to add/remove from the blacklist. Search by process name is supported.' })}</div>
          </div>
          <div className="settings-hide-process-toolbar">
            <input
              className="settings-whitelist-input"
              type="text"
              placeholder={t('settings.app.hideProcess.searchPlaceholder', { defaultValue: 'Search process name' })}
              value={hideProcessFilter}
              onChange={(e) => setHideProcessFilter(e.target.value)}
            />
            <button
              className="settings-whitelist-add-btn"
              type="button"
              onClick={() => {
                refreshRunningProcesses().catch(() => { });
              }}
              disabled={hideProcessLoading}
            >
              {hideProcessLoading
                ? t('settings.app.hideProcess.refreshing', { defaultValue: 'Refreshing...' })
                : t('settings.app.hideProcess.refresh', { defaultValue: 'Refresh windows' })}
            </button>
          </div>
          <div className="settings-hide-process-list">
            {runningProcesses
              .filter((win) => win.processName.toLowerCase().includes(hideProcessKeyword))
              .map((process) => {
                const name = process.processName;
                if (!name) return null;
                const selected = hideProcessList.some((item) => item.trim().toLowerCase() === name.trim().toLowerCase());
                const fallbackText = (process.processName || process.title).charAt(0).toUpperCase();
                return (
                  <button
                    key={`${process.id}-${name}-${process.title}`}
                    className={`settings-hide-process-item ${selected ? 'active' : ''}`}
                    type="button"
                    onClick={() => toggleHideProcess(name)}
                  >
                    <span className={`settings-hide-process-check ${selected ? 'active' : ''}`}>{selected ? '✓' : ''}</span>
                    <span className="settings-hide-process-icon" aria-hidden="true">
                      {process.iconDataUrl ? (
                        <img src={process.iconDataUrl} alt="" />
                      ) : (
                        <span>{fallbackText || '•'}</span>
                      )}
                    </span>
                    <span className="settings-hide-process-name">{name}</span>
                    {process.title && (
                      <span style={{ marginLeft: 8, fontSize: 11, opacity: 0.6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {process.title}
                      </span>
                    )}
                  </button>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
