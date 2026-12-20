

/**
 * @file useSettingsWeather.ts
       
 */

import { useState } from 'react';
import type { useTranslation } from 'react-i18next';
import { request as requestUserAccountApi } from '../../../../../../api/user/userAccountApi.client';
import { resolveDistrictLocationByKeyword } from '../../../../../../api/weather/adcodeApi';
import {
  type WeatherLocationPriority,
  type WeatherProvider,
  DEFAULT_WEATHER_LOCATION_PRIORITY,
  DEFAULT_WEATHER_PRIMARY_PROVIDER,
  loadWeatherLocationConfig,
  saveWeatherLocationConfig,
} from '../../../../../../store/utils/storage';
import { readLocalToken } from '../../../../../../utils/userAccount';
import { WEATHER_ALERT_ENABLED_STORE_KEY } from '../config/settingsTabConfig';
import type { useSettingsNetwork } from './useSettingsNetwork';
import type { useSettingsStore } from './useSettingsStore';

interface SettingsWeatherOptions {
  t: ReturnType<typeof useTranslation>['t'];
  fetchWeatherData: ReturnType<typeof useSettingsStore>['fetchWeatherData'];
  networkTimeoutMs: ReturnType<typeof useSettingsNetwork>['networkTimeoutMs'];
}

export function useSettingsWeather(options: SettingsWeatherOptions) {
  const { t, fetchWeatherData, networkTimeoutMs } = options;
  const [weatherPrimaryProvider, setWeatherPrimaryProvider] = useState<WeatherProvider>(DEFAULT_WEATHER_PRIMARY_PROVIDER);
  const [weatherLocationPriority, setWeatherLocationPriority] = useState<WeatherLocationPriority>(DEFAULT_WEATHER_LOCATION_PRIORITY);
  const [weatherCustomCityInput, setWeatherCustomCityInput] = useState<string>('');
  const [weatherAlertEnabled, setWeatherAlertEnabled] = useState<boolean>(true);
  const [weatherLocationConfigMessage, setWeatherLocationConfigMessage] = useState<{ type: 'success' | 'error'; text: string; } | null>(null);
  const [weatherCustomLocationTesting, setWeatherCustomLocationTesting] = useState(false);
  const [weatherCustomLocationTestMessage, setWeatherCustomLocationTestMessage] = useState<{ type: 'success' | 'error'; text: string; } | null>(null);

  const applyWeatherLocationPriority = async (nextPriority: WeatherLocationPriority): Promise<void> => {
    setWeatherLocationPriority(nextPriority);

    const unknownError = t('settings.common.unknownError', { defaultValue: 'Unknown error' });
    try {
      const city = weatherCustomCityInput.trim();
      const existing = loadWeatherLocationConfig().customLocation;
      let customLocation = existing;

      if (city) {
        const resolved = await resolveDistrictLocationByKeyword(city);
        customLocation = {
          latitude: resolved.latitude,
          longitude: resolved.longitude,
          city: resolved.city,
        };
      }

      saveWeatherLocationConfig({
        priority: nextPriority,
        customLocation: customLocation || null,
      });

      setWeatherLocationConfigMessage({
        type: nextPriority === 'custom' && !customLocation ? 'error' : 'success',
        text: nextPriority === 'custom' && !customLocation
          ? t('settings.weather.messages.customMissingFallback', {
            defaultValue: 'Switched to Custom Location First, but no city is configured; falling back to IP location',
          })
          : t('settings.weather.messages.priorityApplied', {
            defaultValue: 'Location priority applied',
          }),
      });
      setWeatherCustomLocationTestMessage(null);
      fetchWeatherData(undefined, true).catch(() => { });
    } catch (error) {
      setWeatherLocationConfigMessage({
        type: 'error',
        text: t('settings.weather.messages.switchPriorityFailed', {
          defaultValue: 'Failed to switch priority: {{error}}',
          error: error instanceof Error ? error.message : unknownError,
        }),
      });
    }
  };

  const saveWeatherLocationSettings = async (): Promise<void> => {
    const city = weatherCustomCityInput.trim();
    const unknownError = t('settings.common.unknownError', { defaultValue: 'Unknown error' });
    if (weatherLocationPriority === 'custom' && !city) {
      setWeatherLocationConfigMessage({
        type: 'error',
        text: t('settings.weather.messages.customNeedsCity', { defaultValue: 'Please enter a city name before choosing \'Custom Location First\'' }),
      });
      return;
    }

    try {
      let customLocation: { latitude: number; longitude: number; city: string; } | null = null;
      if (city) {
        const resolved = await resolveDistrictLocationByKeyword(city);
        customLocation = {
          latitude: resolved.latitude,
          longitude: resolved.longitude,
          city: resolved.city,
        };
      }

      saveWeatherLocationConfig({
        priority: weatherLocationPriority,
        customLocation,
      });
      setWeatherLocationConfigMessage({
        type: 'success',
        text: customLocation
          ? t('settings.weather.messages.configSavedWithCity', {
            defaultValue: 'Weather location saved ({{city}} {{lat}}, {{lng}})',
            city: customLocation.city,
            lat: customLocation.latitude.toFixed(4),
            lng: customLocation.longitude.toFixed(4),
          })
          : t('settings.weather.messages.configSaved', { defaultValue: 'Weather location saved' }),
      });
      setWeatherCustomLocationTestMessage(null);
      fetchWeatherData(undefined, true).catch(() => { });
    } catch (error) {
      setWeatherLocationConfigMessage({
        type: 'error',
        text: t('settings.weather.messages.cityResolveFailed', {
          defaultValue: 'Failed to resolve city: {{error}}',
          error: error instanceof Error ? error.message : unknownError,
        }),
      });
    }
  };

  const testWeatherCustomLocation = async (): Promise<void> => {
    const city = weatherCustomCityInput.trim();
    const unknownError = t('settings.common.unknownError', { defaultValue: 'Unknown error' });
    if (!city) {
      setWeatherCustomLocationTestMessage({
        type: 'error',
        text: t('settings.weather.messages.cityRequired', { defaultValue: 'Please enter a city name before testing' }),
      });
      return;
    }

    setWeatherCustomLocationTesting(true);
    setWeatherCustomLocationTestMessage(null);

    let custom: { latitude: number; longitude: number; city: string; };
    try {
      custom = await resolveDistrictLocationByKeyword(city);
    } catch (error) {
      setWeatherCustomLocationTesting(false);
      setWeatherCustomLocationTestMessage({
        type: 'error',
        text: t('settings.weather.messages.cityResolveFailed', {
          defaultValue: 'Failed to resolve city: {{error}}',
          error: error instanceof Error ? error.message : unknownError,
        }),
      });
      return;
    }

    const openMeteoParams = new URLSearchParams({
      latitude: String(custom.latitude),
      longitude: String(custom.longitude),
      current: 'temperature_2m',
      timezone: 'auto',
    });
    const openMeteoUrl = `https://api.open-meteo.com/v1/forecast?${openMeteoParams.toString()}`;

    const uapiParams = new URLSearchParams({
      forecast: 'true',
      extended: 'true',
      lang: 'zh',
    });
    if (custom.city) uapiParams.set('city', custom.city);
    const uapiUrl = `https://uapis.cn/api/v1/misc/weather?${uapiParams.toString()}`;

    const testProvider = async (name: string, url: string): Promise<string> => {
      const resp = await window.api.netFetch(url, { timeoutMs: networkTimeoutMs });
      if (!resp.ok) {
        throw new Error(`${name} HTTP ${resp.status}`);
      }
      if (resp.body.trimStart().startsWith('<')) {
        throw new Error(t('settings.weather.messages.providerNonJson', { defaultValue: '{{name}} returned non-JSON', name }));
      }
      JSON.parse(resp.body);
      return t('settings.weather.messages.providerAvailable', { defaultValue: '{{name}} available', name });
    };
    const testQWeatherPro = async (): Promise<string> => {
      const token = readLocalToken();
      const name = 'QWeather Pro';
      if (!token) {
        throw new Error(t('settings.weather.messages.proLoginRequired', { defaultValue: 'Please sign in first' }));
      }
      const qweatherParams = new URLSearchParams({
        location: `${custom.longitude},${custom.latitude}`,
        lang: 'zh',
        unit: 'm',
      });
      const result = await requestUserAccountApi(`/v1/user/weather/daily-3d?${qweatherParams.toString()}`, {
        method: 'GET',
        auth: token,
        timeoutMs: networkTimeoutMs,
      });
      if (!result.ok) {
        throw new Error(`${name} ${result.code}: ${result.message}`);
      }
      return t('settings.weather.messages.providerAvailable', { defaultValue: '{{name}} available', name });
    };

    try {
      const [openMeteoResult, uapiResult, qweatherResult] = await Promise.allSettled([
        testProvider('Open-Meteo', openMeteoUrl),
        testProvider('UAPI', uapiUrl),
        testQWeatherPro(),
      ]);

      const messages: string[] = [];
      let hasFailure = false;

      if (openMeteoResult.status === 'fulfilled') {
        messages.push(openMeteoResult.value);
      } else {
        hasFailure = true;
        messages.push(t('settings.weather.messages.providerUnavailable', {
          defaultValue: '{{name}} unavailable: {{error}}',
          name: 'Open-Meteo',
          error: openMeteoResult.reason instanceof Error ? openMeteoResult.reason.message : unknownError,
        }));
      }

      if (uapiResult.status === 'fulfilled') {
        messages.push(uapiResult.value);
      } else {
        hasFailure = true;
        messages.push(t('settings.weather.messages.providerUnavailable', {
          defaultValue: '{{name}} unavailable: {{error}}',
          name: 'UAPI',
          error: uapiResult.reason instanceof Error ? uapiResult.reason.message : unknownError,
        }));
      }

      if (qweatherResult.status === 'fulfilled') {
        messages.push(qweatherResult.value);
      } else {
        hasFailure = true;
        messages.push(t('settings.weather.messages.providerUnavailable', {
          defaultValue: '{{name}} unavailable: {{error}}',
          name: 'QWeather Pro',
          error: qweatherResult.reason instanceof Error ? qweatherResult.reason.message : unknownError,
        }));
      }

      const separator = t('settings.weather.messages.detailSeparator', { defaultValue: '; ' });
      setWeatherCustomLocationTestMessage({
        type: hasFailure ? 'error' : 'success',
        text: t('settings.weather.messages.testResult', {
          defaultValue: '{{city}} ({{lat}}, {{lng}}) - {{details}}',
          city: custom.city,
          lat: custom.latitude.toFixed(4),
          lng: custom.longitude.toFixed(4),
          details: messages.join(separator),
        }),
      });
    } finally {
      setWeatherCustomLocationTesting(false);
    }
  };

  const applyWeatherAlertEnabled = (enabled: boolean): void => {
    setWeatherAlertEnabled(enabled);
    window.api.storeWrite(WEATHER_ALERT_ENABLED_STORE_KEY, enabled).catch(() => { });
  };

  return {
    weatherPrimaryProvider,
    setWeatherPrimaryProvider,
    weatherLocationPriority,
    setWeatherLocationPriority,
    weatherCustomCityInput,
    setWeatherCustomCityInput,
    weatherAlertEnabled,
    setWeatherAlertEnabled,
    weatherLocationConfigMessage,
    setWeatherLocationConfigMessage,
    weatherCustomLocationTesting,
    setWeatherCustomLocationTesting,
    weatherCustomLocationTestMessage,
    setWeatherCustomLocationTestMessage,
    applyWeatherLocationPriority,
    saveWeatherLocationSettings,
    testWeatherCustomLocation,
    applyWeatherAlertEnabled,
  };
}
