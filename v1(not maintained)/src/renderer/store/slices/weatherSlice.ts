

/**
 * @file weatherSlice.ts
       
 */

import type { StateCreator } from 'zustand';
import type { WeatherSlice, WeatherApiConfig } from '../types';
import { fetchWeather } from '../../api/weather/weatherApi';
import { fetchLocation, type LocationInfo } from '../../api/weather/locationApi';
import { resolveDistrictLocationByCoordinates } from '../../api/weather/adcodeApi';
import {
  loadWeatherFromStorage,
  saveWeatherToStorage,
  loadLocationFromStorage,
  saveLocationToStorage,
  loadWeatherLocationConfig,
  saveWeatherLocationConfig,
  type WeatherLocationConfig,
} from '../utils/storage';
import { logger } from '../../utils/logger';

function locationSelectionKey(config: WeatherLocationConfig): string {
  return JSON.stringify([config.priority, config.customLocation?.latitude, config.customLocation?.longitude, config.customLocation?.city || '']);
}

export const createWeatherSlice: StateCreator<WeatherSlice, [], [], WeatherSlice> = (set, get) => {
  let locationRequest: Promise<LocationInfo | null> | undefined;
  let locationRequestKey = '';

  return {
    weather: loadWeatherFromStorage(),
    location: loadLocationFromStorage(),

    setWeather: (data) => {
      saveWeatherToStorage(data);
      set({ weather: data });
    },

    refreshLocation: async (forceRefresh = false) => {
      const config = loadWeatherLocationConfig();
      const selectionKey = locationSelectionKey(config);
      if (!locationRequest || locationRequestKey !== selectionKey) {
        locationRequestKey = selectionKey;
        locationRequest = (async () => {
          const custom = config.customLocation;
          const customLocation: LocationInfo | null = custom
            && Number.isFinite(custom.latitude) && Number.isFinite(custom.longitude)
            ? { ...custom, city: custom.city || '', regionName: custom.regionName || '', country: custom.country || '' }
            : null;
          const resolveCustom = async (): Promise<LocationInfo | null> => {
            if (!customLocation || /^[A-Z]{2}$/.test(customLocation.countryCode ?? '')) return customLocation;
            const cached = get().location ?? loadLocationFromStorage();
            try {
              const metadata = cached?.latitude === customLocation.latitude && cached.longitude === customLocation.longitude
                && /^[A-Z]{2}$/.test(cached.countryCode ?? '')
                ? cached
                : await resolveDistrictLocationByCoordinates(customLocation.latitude, customLocation.longitude);
              const enriched = { ...metadata, latitude: customLocation.latitude, longitude: customLocation.longitude, city: customLocation.city || metadata.city };
              const current = loadWeatherLocationConfig();
              if (locationSelectionKey(current) === selectionKey) {
                saveWeatherLocationConfig({ ...current, customLocation: { ...enriched, city: current.customLocation?.city || '' } });
              }
              return enriched;
            } catch (error) {
              logger.warn('[Location] Failed to resolve country for custom location:', error);
              return customLocation;
            }
          };
          if (config.priority === 'custom' && customLocation) return resolveCustom();
          try {
            return await fetchLocation();
          } catch (error) {
            logger.warn('[Location] IP geolocation failed:', error);
          }
          return resolveCustom();
        })();
      }

      const pending = locationRequest;
      try {
        const fresh = await pending;

        if (locationSelectionKey(loadWeatherLocationConfig()) !== selectionKey) return get().refreshLocation(forceRefresh);
        const location = fresh ?? (forceRefresh ? null : loadLocationFromStorage());
        if (location) {
          if (fresh) saveLocationToStorage(location);
          set({ location });
        }
        return location;
      } finally {
        if (locationRequest === pending) locationRequest = undefined;
      }
    },

    fetchWeatherData: async (config?: WeatherApiConfig, forceRefresh?: boolean) => {
      try {
        const location = config
          ? { latitude: config.latitude, longitude: config.longitude }
          : await get().refreshLocation(forceRefresh);
        if (!location) {
          logger.error('[Weather] No location available, skipping fetch');
          return;
        }
        const weather = await fetchWeather({ latitude: location.latitude, longitude: location.longitude });
        saveWeatherToStorage(weather);
        set({ weather });
      } catch (error) {
        logger.error('[Weather] Failed to fetch weather data:', error);
      }
    },
  };
};
