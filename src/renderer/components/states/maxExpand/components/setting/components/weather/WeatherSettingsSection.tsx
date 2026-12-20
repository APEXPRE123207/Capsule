

/**
 * @file WeatherSettingsSection.tsx
       
 */

import { useState } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { WeatherSettingsPageKey } from '../../utils/settingsConfig';
import type { WeatherLocationPriority, WeatherProvider } from '../../../../../../../store/utils/storage';
import { SvgIcon } from '../../../../../../../utils/SvgIcon';
import { SettingsPageNavigation, SettingsPageNavigationToggle } from '../SettingsPageNavigation';

interface WeatherMessage {
  type: 'error' | 'success';
  text: string;
}

interface WeatherSettingsSectionProps {
  currentWeatherSettingsPageLabel: string;
  weatherSettingsPage: WeatherSettingsPageKey;
  weatherLocationPriorityOptions: Array<{ value: WeatherLocationPriority; label: string }>;
  weatherLocationPriority: WeatherLocationPriority;
  applyWeatherLocationPriority: (value: WeatherLocationPriority) => Promise<void>;
  setWeatherLocationConfigMessage: (message: WeatherMessage | null) => void;
  weatherCustomCityInput: string;
  setWeatherCustomCityInput: (value: string) => void;
  testWeatherCustomLocation: () => Promise<void>;
  setWeatherCustomLocationTesting: (value: boolean) => void;
  setWeatherCustomLocationTestMessage: (message: WeatherMessage | null) => void;
  weatherCustomLocationTesting: boolean;
  saveWeatherLocationSettings: () => Promise<void>;
  weatherLocationConfigMessage: WeatherMessage | null;
  weatherCustomLocationTestMessage: WeatherMessage | null;
  weatherProviderOptions: Array<{ value: WeatherProvider; label: string }>;
  weatherPrimaryProvider: WeatherProvider;
  isProUser: boolean;
  setWeatherPrimaryProvider: (value: WeatherProvider) => void;
  saveWeatherProviderConfig: (payload: { primaryProvider: WeatherProvider }) => void;
  weatherAlertEnabled: boolean;
  setWeatherAlertEnabled: (value: boolean) => void;
  weatherSettingsPages: WeatherSettingsPageKey[];
  weatherSettingsPageLabels: Record<WeatherSettingsPageKey, string>;
  setWeatherSettingsPage: (page: WeatherSettingsPageKey) => void;
}

export function WeatherSettingsSection(props: WeatherSettingsSectionProps): ReactElement {
  const { t } = useTranslation();
  const [pageNavigationExpanded, setPageNavigationExpanded] = useState(false);
  const locationPriorityKeyMap: Record<WeatherLocationPriority, string> = {
    ip: 'settings.weather.options.locationPriority.ip',
    custom: 'settings.weather.options.locationPriority.custom',
  };
  const providerPriorityKeyMap: Record<WeatherProvider, string> = {
    'open-meteo': 'settings.weather.options.providerPriority.openMeteo',
    uapi: 'settings.weather.options.providerPriority.uapi',
    'qweather-pro': 'settings.weather.options.providerPriority.qweatherPro',
  };
  const {
    currentWeatherSettingsPageLabel,
    weatherSettingsPage,
    weatherLocationPriorityOptions,
    weatherLocationPriority,
    applyWeatherLocationPriority,
    setWeatherLocationConfigMessage,
    weatherCustomCityInput,
    setWeatherCustomCityInput,
    testWeatherCustomLocation,
    setWeatherCustomLocationTesting,
    setWeatherCustomLocationTestMessage,
    weatherCustomLocationTesting,
    saveWeatherLocationSettings,
    weatherLocationConfigMessage,
    weatherCustomLocationTestMessage,
    weatherProviderOptions,
    weatherPrimaryProvider,
    isProUser,
    setWeatherPrimaryProvider,
    saveWeatherProviderConfig,
    weatherAlertEnabled,
    setWeatherAlertEnabled,
    weatherSettingsPages,
    weatherSettingsPageLabels,
    setWeatherSettingsPage,
  } = props;

  return (
    <div className="max-expand-settings-section">
      <div className="max-expand-settings-title settings-app-title-line">
        <span>{t('settings.labels.weather', { defaultValue: 'Weather' })}</span>
        <span className="settings-app-title-sub">- {currentWeatherSettingsPageLabel}</span>
        <SettingsPageNavigationToggle
          expanded={pageNavigationExpanded}
          label={t(pageNavigationExpanded ? 'settings.navigation.collapse' : 'settings.navigation.expand')}
          onToggle={() => setPageNavigationExpanded((current) => !current)}
        />
      </div>

      <div className="settings-app-pages-layout settings-weather-pages-layout">
        <div className="settings-app-page-main">
          {weatherSettingsPage === 'location' && (
            <div className="settings-cards">

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.weather.locationPriority.title', { defaultValue: 'Location Priority' })}</div>
                  <div className="settings-card-subtitle">{t('settings.weather.locationPriority.hint', { defaultValue: 'Prefer IP-based auto location or custom location' })}</div>
                </div>
                <div className="settings-lyrics-source-options">
                  {weatherLocationPriorityOptions.map((opt) => (
                    <button
                      key={opt.value}
                      className={`settings-lyrics-source-btn ${weatherLocationPriority === opt.value ? 'active' : ''}`}
                      type="button"
                      onClick={() => {
                        applyWeatherLocationPriority(opt.value).catch((error: unknown) => {
                          setWeatherLocationConfigMessage({
                            type: 'error',
                            text: t('settings.weather.messages.switchPriorityFailed', {
                              defaultValue: 'Failed to switch priority: {{error}}',
                              error: error instanceof Error ? error.message : t('settings.common.unknownError', { defaultValue: 'Unknown error' }),
                            }),
                          });
                        });
                      }}
                    >
                      {t(locationPriorityKeyMap[opt.value], { defaultValue: opt.label })}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.weather.customCityTitle', { defaultValue: 'Custom City' })}</div>
                  <div className="settings-card-subtitle">{t('settings.weather.customCityHint', { defaultValue: 'Only used when \'Custom Location First\' is active. Test before saving; Chinese / Pinyin / English are supported.' })}</div>
                </div>
                <div className="settings-hotkey-row">
                  <label className="settings-field" style={{ flex: 1 }}>
                    <span className="settings-field-label">{t('settings.weather.cityName', { defaultValue: 'City Name' })}</span>
                    <input
                      className="settings-field-input"
                      type="text"
                      placeholder={t('settings.weather.cityPlaceholder', { defaultValue: 'e.g. Hangzhou / Tokyo / New York' })}
                      value={weatherCustomCityInput}
                      onChange={(e) => {
                        setWeatherCustomCityInput(e.target.value);
                      }}
                    />
                  </label>
                </div>
                <div className="settings-hotkey-row">
                  <button
                    className="settings-hotkey-btn"
                    type="button"
                    onClick={() => {
                      testWeatherCustomLocation().catch((error: unknown) => {
                        setWeatherCustomLocationTesting(false);
                        setWeatherCustomLocationTestMessage({
                          type: 'error',
                          text: t('settings.weather.messages.testFailed', {
                            defaultValue: 'Test failed: {{error}}',
                            error: error instanceof Error ? error.message : t('settings.common.unknownError', { defaultValue: 'Unknown error' }),
                          }),
                        });
                      });
                    }}
                    disabled={weatherCustomLocationTesting}
                  >
                    {weatherCustomLocationTesting
                      ? t('settings.weather.testing', { defaultValue: 'Testing...' })
                      : t('settings.weather.testCustomLocation', { defaultValue: 'Test Custom Location (Multiple APIs)' })}
                  </button>
                  <button
                    className="settings-hotkey-btn"
                    type="button"
                    onClick={() => {
                      saveWeatherLocationSettings().catch((error: unknown) => {
                        setWeatherLocationConfigMessage({
                          type: 'error',
                          text: t('settings.common.saveFailed', {
                            defaultValue: 'Save failed: {{error}}',
                            error: error instanceof Error ? error.message : t('settings.common.unknownError', { defaultValue: 'Unknown error' }),
                          }),
                        });
                      });
                    }}
                  >
                    {t('settings.weather.saveLocation', { defaultValue: 'Save Location Settings' })}
                  </button>
                </div>
                {weatherLocationConfigMessage && (
                  <div className="settings-music-hint" style={{ color: weatherLocationConfigMessage.type === 'error' ? '#ff7f7f' : '#7be495' }}>
                    {weatherLocationConfigMessage.text}
                  </div>
                )}
                {weatherCustomLocationTestMessage && (
                  <div className="settings-music-hint" style={{ color: weatherCustomLocationTestMessage.type === 'error' ? '#ff7f7f' : '#7be495' }}>
                    {weatherCustomLocationTestMessage.text}
                  </div>
                )}
              </div>

            </div>
          )}

          {weatherSettingsPage === 'provider' && (
            <div className="settings-cards">
              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.weather.providerPriority.title', { defaultValue: 'Weather Provider Priority' })}</div>
                  <div className="settings-card-subtitle">{t('settings.weather.providerPriority.hint', { defaultValue: 'Prefer Open-Meteo, UAPI, or QWeather, then auto-fallback' })}</div>
                </div>
                <div className="settings-lyrics-source-options">
                  {weatherProviderOptions.map((opt) => (
                    (() => {
                      const isQweatherPro = opt.value === 'qweather-pro';
                      const disabled = isQweatherPro && !isProUser;
                      return (
                        <button
                          key={opt.value}
                          className={`settings-lyrics-source-btn ${weatherPrimaryProvider === opt.value ? 'active' : ''}`}
                          type="button"
                          disabled={disabled}
                          title={disabled ? t('settings.weather.proOnlyHint', { defaultValue: 'Unavailable for current account' }) : undefined}
                          onClick={() => {
                            if (disabled) return;
                            setWeatherPrimaryProvider(opt.value);
                            saveWeatherProviderConfig({ primaryProvider: opt.value });
                          }}
                        >
                          {t(providerPriorityKeyMap[opt.value], { defaultValue: opt.label })}
                        </button>
                      );
                    })()
                  ))}
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.weather.alert.title', { defaultValue: 'Startup Weather Alert Prompt' })}</div>
                  <div className="settings-card-subtitle">{t('settings.weather.alert.hint', { defaultValue: 'Before startup auto update check, request QWeather alerts first. Update check continues after you confirm close.' })}</div>
                </div>
                <div className="settings-card-inline-row">
                  <label
                    className="settings-card-check"
                    title={!isProUser ? t('settings.weather.proOnlyHint', { defaultValue: 'Unavailable for current account' }) : undefined}
                  >
                    <input
                      type="checkbox"
                      checked={weatherAlertEnabled}
                      disabled={!isProUser}
                      onChange={(e) => {
                        if (!isProUser) return;
                        setWeatherAlertEnabled(e.target.checked);
                      }}
                    />
                    {t('settings.weather.alert.enabled', { defaultValue: 'Enable alert prompt' })}
                  </label>
                </div>
              </div>

            </div>
          )}
        </div>

        <SettingsPageNavigation
          activePage={weatherSettingsPage}
          expanded={pageNavigationExpanded}
          pages={weatherSettingsPages}
          pageLabels={weatherSettingsPageLabels}
          navigationLabel={t('settings.weather.pagination')}
          onSelectPage={setWeatherSettingsPage}
        />
      </div>
    </div>
  );
}
