

/**
 * @file ClipboardHistorySettingsSection.tsx
       
 */

import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

const CLIPBOARD_HISTORY_STORE_KEY = 'clipboard-history-recent';
const CLIPBOARD_HISTORY_LOCAL_STORAGE_KEY = 'eIsland_clipboard_history_recent';
const CLIPBOARD_HISTORY_ENABLED_STORE_KEY = 'clipboard-history-enabled';
const CLIPBOARD_HISTORY_LIMIT_STORE_KEY = 'clipboard-history-limit';
const CLIPBOARD_HISTORY_EXIT_MAX_EXPAND_ON_COPY_STORE_KEY = 'clipboard-history-exit-max-expand-on-copy';
const DEFAULT_HISTORY_LIMIT = 10;

const HISTORY_LIMIT_OPTIONS: number[] = [10, 20, 30, 50];

export function ClipboardHistorySettingsSection(): ReactElement {
  const { t } = useTranslation();
  const [historyEnabled, setHistoryEnabled] = useState<boolean>(true);
  const [historyLimit, setHistoryLimit] = useState<number>(DEFAULT_HISTORY_LIMIT);
  const [exitMaxExpandOnCopy, setExitMaxExpandOnCopy] = useState<boolean>(false);
  const [clearStatus, setClearStatus] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(CLIPBOARD_HISTORY_ENABLED_STORE_KEY).then((value) => {
      if (cancelled) return;
      if (typeof value === 'boolean') {
        setHistoryEnabled(value);
      }
    }).catch(() => { });

    window.api.storeRead(CLIPBOARD_HISTORY_LIMIT_STORE_KEY).then((value) => {
      if (cancelled) return;
      if (typeof value === 'number' && Number.isFinite(value)) {
        const safe = Math.max(1, Math.min(50, Math.round(value)));
        setHistoryLimit(safe);
      }
    }).catch(() => { });

    window.api.storeRead(CLIPBOARD_HISTORY_EXIT_MAX_EXPAND_ON_COPY_STORE_KEY).then((value) => {
      if (cancelled) return;
      if (typeof value === 'boolean') {
        setExitMaxExpandOnCopy(value);
      }
    }).catch(() => { });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleChangeEnabled = (next: boolean): void => {
    const prev = historyEnabled;
    setHistoryEnabled(next);
    window.api.storeWrite(CLIPBOARD_HISTORY_ENABLED_STORE_KEY, next).catch(() => {
      setHistoryEnabled(prev);
    });
  };

  const handleChangeLimit = (next: number): void => {
    const prev = historyLimit;
    setHistoryLimit(next);
    window.api.storeWrite(CLIPBOARD_HISTORY_LIMIT_STORE_KEY, next).catch(() => {
      setHistoryLimit(prev);
    });
  };

  const handleChangeExitMaxExpandOnCopy = (next: boolean): void => {
    const prev = exitMaxExpandOnCopy;
    setExitMaxExpandOnCopy(next);
    window.api.storeWrite(CLIPBOARD_HISTORY_EXIT_MAX_EXPAND_ON_COPY_STORE_KEY, next).catch(() => {
      setExitMaxExpandOnCopy(prev);
    });
  };

  const handleClearHistory = (): void => {
    setClearStatus('');
    try {
      localStorage.removeItem(CLIPBOARD_HISTORY_LOCAL_STORAGE_KEY);
    } catch {
      // noop
    }
    window.api.storeWrite(CLIPBOARD_HISTORY_STORE_KEY, []).then(() => {
      setClearStatus(t('settings.clipboardHistory.messages.clearSuccess', { defaultValue: 'Clipboard history cleared' }));
    }).catch(() => {
      setClearStatus(t('settings.clipboardHistory.messages.clearFailed', { defaultValue: 'Clear failed, please try again' }));
    });
  };

  return (
    <div className="max-expand-settings-section">
      <div className="settings-cards">
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.clipboardHistory.enabled.title', { defaultValue: 'History Recording' })}</div>
            <div className="settings-card-subtitle">{t('settings.clipboardHistory.enabled.hint', { defaultValue: 'When disabled, no new clipboard records are added, while existing records are kept.' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={historyEnabled}
                onChange={(e) => handleChangeEnabled(e.target.checked)}
              />
              {t('settings.clipboardHistory.enabled.toggle', { defaultValue: 'Enable clipboard history' })}
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.clipboardHistory.limit.title', { defaultValue: 'Max Records' })}</div>
            <div className="settings-card-subtitle">{t('settings.clipboardHistory.limit.hint', { defaultValue: 'New records are stored using this rolling limit.' })}</div>
          </div>
          <div className="settings-lyrics-source-options">
            {HISTORY_LIMIT_OPTIONS.map((value) => (
              <button
                key={value}
                className={`settings-lyrics-source-btn ${historyLimit === value ? 'active' : ''}`}
                type="button"
                onClick={() => handleChangeLimit(value)}
              >
                {t(`settings.clipboardHistory.limit.options.${value}`, { defaultValue: `${value} items` })}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.clipboardHistory.exitMaxExpandOnCopy.title', { defaultValue: 'Auto Exit After Copy' })}</div>
            <div className="settings-card-subtitle">{t('settings.clipboardHistory.exitMaxExpandOnCopy.hint', { defaultValue: 'Automatically exits max expand after copying a history item; returns to lyrics view when music is playing, otherwise to idle.' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={exitMaxExpandOnCopy}
                onChange={(e) => handleChangeExitMaxExpandOnCopy(e.target.checked)}
              />
              {t('settings.clipboardHistory.exitMaxExpandOnCopy.toggle', { defaultValue: 'Enable exit max expand after copy' })}
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.clipboardHistory.actions.title', { defaultValue: 'Data Management' })}</div>
            <div className="settings-card-subtitle">{t('settings.clipboardHistory.actions.hint', { defaultValue: 'You can clear all saved clipboard history at once.' })}</div>
          </div>
          <div className="settings-hotkey-row" style={{ gap: 8 }}>
            <button className="settings-hotkey-btn" type="button" onClick={handleClearHistory}>
              {t('settings.clipboardHistory.actions.clear', { defaultValue: 'Clear history' })}
            </button>
          </div>
          {clearStatus ? <div className="settings-music-hint">{clearStatus}</div> : null}
        </div>
      </div>
    </div>
  );
}
