

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { AppSettingsSectionProps } from './types';
import type { AppLanguage } from '../../../../../../../../i18n';
import { resolveCountryIcon } from '../../../../../../../../utils/SvgIcon/country-icon';

type LanguageSettingsPageProps = Pick<AppSettingsSectionProps, 'appLanguage' | 'applyAppLanguage'>;

export function LanguageSettingsPage({ appLanguage, applyAppLanguage }: LanguageSettingsPageProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className="max-expand-settings-section">
      <div className="settings-cards">
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.language.title', { defaultValue: 'Display Language' })}</div>
            <div className="settings-card-subtitle">{t('settings.language.hint', { defaultValue: 'Changes apply immediately to localized UI text' })}</div>
          </div>
          <div className="settings-lyrics-source-options">
            {([
              { value: 'en-US', label: 'English' },
            ] as Array<{ value: AppLanguage; label: string }>).map((opt) => {
              const iconSrc = resolveCountryIcon(opt.value);
              return (
                <button
                  key={opt.value}
                  className={`settings-lyrics-source-btn ${appLanguage === opt.value ? 'active' : ''}`}
                  type="button"
                  onClick={() => applyAppLanguage(opt.value)}
                >
                  {iconSrc && <img className="settings-language-flag-icon no-filter" src={iconSrc} alt="" draggable={false} />}
                  {opt.label}
                </button>
              );
            })}
          </div>
          <div className="settings-music-hint">
            {t(`settings.language.current.${appLanguage}`)}
          </div>
        </div>
      </div>
    </div>
  );
}
