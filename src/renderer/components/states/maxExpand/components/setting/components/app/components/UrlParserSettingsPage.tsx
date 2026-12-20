

/**
 * @file UrlParserSettingsPage.tsx
       
 */

import { useState } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { AppSettingsSectionProps } from './types';

type UrlParserSettingsPageProps = Pick<
  AppSettingsSectionProps,
  | 'clipboardUrlMonitorEnabled'
  | 'setClipboardUrlMonitorEnabled'
  | 'clipboardUrlDetectMode'
  | 'setClipboardUrlDetectMode'
  | 'clipboardUrlBlacklist'
  | 'setClipboardUrlBlacklist'
  | 'clipboardUrlSuppressInFavorites'
  | 'setClipboardUrlSuppressInFavorites'
>;

const normalizeBlacklistDomain = (raw: string): string => {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return '';
  try {
    const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    return new URL(withScheme).hostname.toLowerCase().replace(/\.$/, '');
  } catch {
    return '';
  }
};

export function UrlParserSettingsPage({
  clipboardUrlMonitorEnabled,
  setClipboardUrlMonitorEnabled,
  clipboardUrlDetectMode,
  setClipboardUrlDetectMode,
  clipboardUrlBlacklist,
  setClipboardUrlBlacklist,
  clipboardUrlSuppressInFavorites,
  setClipboardUrlSuppressInFavorites,
}: UrlParserSettingsPageProps): ReactElement {
  const { t } = useTranslation();
  const [clipboardBlacklistDraft, setClipboardBlacklistDraft] = useState<string>('');
  const [clipboardBlacklistError, setClipboardBlacklistError] = useState<string>('');

  const addDomain = (): void => {
    const domain = normalizeBlacklistDomain(clipboardBlacklistDraft);
    if (!domain) {
      setClipboardBlacklistError(t('settings.app.urlParser.errors.invalidDomain', { defaultValue: 'Please enter a valid domain' }));
      return;
    }
    const exists = clipboardUrlBlacklist.some((item) => item === domain);
    if (exists) {
      setClipboardBlacklistError(t('settings.app.urlParser.errors.domainExists', { defaultValue: 'Domain already exists in blacklist' }));
      return;
    }
    const prev = clipboardUrlBlacklist;
    const next = [...prev, domain];
    setClipboardUrlBlacklist(next);
    setClipboardBlacklistDraft('');
    window.api.clipboardUrlBlacklistSet(next).catch(() => {
      setClipboardUrlBlacklist(prev);
      setClipboardBlacklistError(t('settings.app.urlParser.errors.saveFailed', { defaultValue: 'Save failed, please retry' }));
    });
  };

  return (
    <div className="max-expand-settings-section">
      <div className="settings-cards">
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.urlParser.title', { defaultValue: 'Clipboard URL Monitor' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.urlParser.hint', { defaultValue: 'Show prompt when URL is detected in clipboard' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={clipboardUrlMonitorEnabled}
                onChange={(e) => {
                  const next = e.target.checked;
                  setClipboardUrlMonitorEnabled(next);
                  window.api.clipboardUrlMonitorSet(next).catch(() => {
                    setClipboardUrlMonitorEnabled(!next);
                  });
                }}
              />
              {t('settings.app.urlParser.enableToggle', { defaultValue: 'Enable clipboard URL monitor' })}
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.urlParser.detectModes', { defaultValue: 'Detection mode' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.urlParser.detectModesHint', { defaultValue: 'Choose what is treated as a URL, and optionally silence prompts while the favorites view is open.' })}</div>
          </div>
          <div className="settings-lyrics-source-options">
            {([
              { value: 'https-only', label: t('settings.app.urlParser.modeHttpsOnly', { defaultValue: 'Require https prefix' }) },
              { value: 'http-https', label: t('settings.app.urlParser.modeHttpHttps', { defaultValue: 'Allow http/https' }) },
              { value: 'domain-only', label: t('settings.app.urlParser.modeDomainOnly', { defaultValue: 'Allow domain-only' }) },
            ] as Array<{ value: 'https-only' | 'http-https' | 'domain-only'; label: string }>).map((opt) => (
              <button
                key={opt.value}
                className={`settings-lyrics-source-btn ${clipboardUrlDetectMode === opt.value ? 'active' : ''}`}
                type="button"
                onClick={() => {
                  setClipboardUrlDetectMode(opt.value);
                  window.api.clipboardUrlDetectModeSet(opt.value).catch(() => { });
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={clipboardUrlSuppressInFavorites}
                onChange={(e) => {
                  const next = e.target.checked;
                  const prev = clipboardUrlSuppressInFavorites;
                  setClipboardUrlSuppressInFavorites(next);
                  try {
                    localStorage.setItem('clipboard-url-suppress-in-url-favorites', next ? '1' : '0');
                  } catch {
                    // noop
                  }
                  window.api.storeWrite('clipboard-url-suppress-in-url-favorites', next).catch(() => {
                    setClipboardUrlSuppressInFavorites(prev);
                    try {
                      localStorage.setItem('clipboard-url-suppress-in-url-favorites', prev ? '1' : '0');
                    } catch {
                      // noop
                    }
                  });
                }}
              />
              {t('settings.app.urlParser.suppressInFavorites', { defaultValue: 'Do not notify in favorites view' })}
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.urlParser.blacklistTitle', { defaultValue: 'URL Blacklist (by domain)' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.urlParser.blacklistHint', { defaultValue: 'Blocked domains are filtered from notifications' })}</div>
          </div>
          <div className="settings-hotkey-row" style={{ gap: 8 }}>
            <input
              className="settings-whitelist-input"
              type="text"
              placeholder={t('settings.app.urlParser.blacklistPlaceholder', { defaultValue: 'Enter domain, e.g. example.com' })}
              value={clipboardBlacklistDraft}
              onChange={(e) => {
                setClipboardBlacklistDraft(e.target.value);
                setClipboardBlacklistError('');
              }}
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return;
                e.preventDefault();
                addDomain();
              }}
            />
            <button className="settings-whitelist-add-btn" type="button" onClick={addDomain}>
              {t('settings.app.urlParser.addDomain', { defaultValue: 'Add domain' })}
            </button>
          </div>
          {clipboardBlacklistError && <div className="settings-hotkey-error">{clipboardBlacklistError}</div>}

          <div className="settings-hide-selected">
            {clipboardUrlBlacklist.length === 0 ? (
              <span className="settings-hide-selected-empty">{t('settings.app.urlParser.emptyBlacklist', { defaultValue: 'No blacklisted domains' })}</span>
            ) : clipboardUrlBlacklist.map((domain) => (
              <button
                key={domain}
                className="settings-hide-selected-item"
                type="button"
                onClick={() => {
                  const next = clipboardUrlBlacklist.filter((item) => item !== domain);
                  const prev = clipboardUrlBlacklist;
                  setClipboardUrlBlacklist(next);
                  window.api.clipboardUrlBlacklistSet(next).catch(() => {
                    setClipboardUrlBlacklist(prev);
                    setClipboardBlacklistError(t('settings.app.urlParser.errors.saveFailed', { defaultValue: 'Save failed, please retry' }));
                  });
                }}
                title={t('settings.app.urlParser.removeDomain', { defaultValue: 'Remove domain' })}
              >
                {domain} ×
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
