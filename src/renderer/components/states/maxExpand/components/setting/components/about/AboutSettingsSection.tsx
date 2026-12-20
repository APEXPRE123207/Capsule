/*
 * Capsule - A sleek Dynamic Island inspired floating widget for Windows.
 * Based on eIsland (https://github.com/JNTMTMTM/eIsland), GPL-3.0.
 */

/**
 * @file AboutSettingsSection.tsx
 * @description Settings - About Capsule
 */

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import capsuleLogo from '../../../../../../../assets/logo/capsule_logo.png';
import { ALL_DEPENDENCIES } from '../../../../../../config/dynamicIslandDependencies';
import type { AboutSettingsPageKey } from './components/AboutSettingsPageDots';

interface AboutSettingsSectionProps {
  aboutVersion: string;
  initialPage?: AboutSettingsPageKey;
}

const CAPSULE_REPO_URL = 'https://github.com/APEXPRE123207/Capsule';

export function AboutSettingsSection({ aboutVersion }: AboutSettingsSectionProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className="max-expand-settings-section settings-about">
      <div className="max-expand-settings-title settings-app-title-line">
        <span>{t('settings.labels.about', { defaultValue: 'About' })}</span>
      </div>
      <div className="settings-about-page-panel">
        <div className="settings-about-author">
          <img className="settings-about-avatar" src={capsuleLogo} alt="Capsule Logo" />
          <div className="settings-about-author-info">
            <div className="settings-about-name">
              <a
                className="settings-about-github"
                href={CAPSULE_REPO_URL}
                target="_blank"
                rel="noreferrer"
                title="GitHub"
              >
                <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor">
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z" />
                </svg>
              </a>
              Capsule
            </div>
            <div className="settings-about-version">v{aboutVersion}</div>
          </div>
        </div>
        <div className="settings-about-links">
          <div className="settings-about-row">
            <span className="settings-about-label">{t('settings.about.links.sourceCode', { defaultValue: 'Source Code' })}</span>
            <a className="settings-about-link" href={CAPSULE_REPO_URL} target="_blank" rel="noreferrer">
              github.com/APEXPRE123207/Capsule
            </a>
          </div>
          <div className="settings-about-row">
            <span className="settings-about-label">{t('settings.about.links.license', { defaultValue: 'License' })}</span>
            <a className="settings-about-link" href={`${CAPSULE_REPO_URL}/blob/main/LICENSE`} target="_blank" rel="noreferrer">
              GNU General Public License v3.0
            </a>
          </div>
        </div>
        <div className="settings-about-deps">
          <div className="settings-about-deps-title">{t('settings.about.depsTitle', { defaultValue: 'Open Source Dependencies' })}</div>
          <div className="settings-about-deps-grid">
            {ALL_DEPENDENCIES.map((dep) =>
              dep.url ? (
                <a className="settings-about-dep" href={dep.url} target="_blank" rel="noreferrer" key={dep.name}>{dep.name}</a>
              ) : (
                <span className="settings-about-dep" key={dep.name}>{dep.name}</span>
              ),
            )}
          </div>
        </div>
        <div className="settings-about-footer">
          <div className="settings-about-copyright">© 2026 Capsule</div>
          <div className="settings-about-slogan">Dynamic Island for Windows</div>
        </div>
      </div>
    </div>
  );
}
