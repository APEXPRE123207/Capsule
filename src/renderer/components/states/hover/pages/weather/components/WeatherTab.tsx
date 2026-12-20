/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
  
 *
      
 * Copyright (C) 2026 pyisland.com
 *
   [](https://github.com/  APEX)
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 */

/**
 * @file WeatherTab.tsx
       
 */

import { type SyntheticEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useIslandStore from '../../../../../../store/slices';
import { abbreviateWeatherDescription } from '../../../../../../utils/weatherText';
import '../../../../../../styles/hover/weather-tab.css';
import { FALLBACK_WEATHER_ICON } from '../config/weatherConfig';
import {
  getWeekLabel,
  getWeatherIconPath,
  getWeatherSmallIconPath,
  formatPrecipitationText,
  formatWindText,
} from '../utils/weatherUtils';

export function WeatherTab(): React.ReactElement {
  const { t } = useTranslation();
  const weather = useIslandStore(s => s.weather);
  const location = useIslandStore(s => s.location);
  const fetchWeatherData = useIslandStore(s => s.fetchWeatherData);
  const [refreshing, setRefreshing] = useState(false);
  const hour = new Date().getHours();
  const isDay = hour >= 6 && hour < 18;
  const currentWeatherDesc = abbreviateWeatherDescription(weather.description, t);

  const handleIconError = (event: SyntheticEvent<HTMLImageElement>): void => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = FALLBACK_WEATHER_ICON;
  };

  const handleRefresh = async (): Promise<void> => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await fetchWeatherData(undefined, true);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="weather-tab">

      <img
        src={getWeatherIconPath(weather.iconCode, isDay)}
        alt={currentWeatherDesc}
        className={`weather-tab-icon weather-tab-icon-clickable${refreshing ? ' weather-tab-icon-spinning' : ''}`}
        onClick={handleRefresh}
        onError={handleIconError}
        title={t('hover.weather.refreshTitle', { defaultValue: 'Click to refresh weather' })}
      />

      <div className="weather-tab-left">
        <div className="weather-tab-current">
          <span className="text-[10px] opacity-60 leading-tight">{t('hover.weather.today', { defaultValue: 'Tdy' })}</span>
          <div className="weather-tab-temp">
            <span className="text-xl font-medium leading-none tabular-nums">
              {weather.temperature}°
            </span>
            <span className="text-[10px] opacity-60 leading-tight">
              {currentWeatherDesc}
            </span>
          </div>
        </div>
        <div className="weather-tab-location">
          <span className="text-[10px] opacity-60 leading-tight">
            {location?.city ?? t('hover.weather.unknownCity', { defaultValue: 'N/A' })}
          </span>
          <span className="text-[10px] opacity-40 leading-tight tabular-nums">
            {location ? `${location.latitude.toFixed(2)}°N ${location.longitude.toFixed(2)}°E` : ''}
          </span>
        </div>
      </div>

      <div className="weather-tab-divider" />

      <div className="weather-tab-forecast">
        {weather.forecast.map((day, index) => (
          <div key={`${getWeekLabel(index, t)}-${day.description}-${day.iconCode}-${day.temperatureMin}-${day.temperatureMax}`} className="weather-tab-forecast-row">
            <span className="text-xs opacity-60 w-6 leading-none">{getWeekLabel(index, t)}</span>
            <img
              src={getWeatherSmallIconPath(day.iconCode, isDay)}
              alt={abbreviateWeatherDescription(day.description, t)}
              className="weather-tab-forecast-icon"
              onError={handleIconError}
            />
            <span className="text-xs leading-none">{abbreviateWeatherDescription(day.description, t)}</span>
            <span className="text-[10px] opacity-40 leading-none">{t('hover.weather.rainPrefix', { defaultValue: 'R' })}{formatPrecipitationText(day.precipitationProbability, t)}</span>
            <span className="text-[10px] opacity-40 leading-none">{t('hover.weather.windPrefix', { defaultValue: 'W' })}{formatWindText(day.windSpeed, t)}</span>
            <span className="text-xs tabular-nums leading-none">
              {(day.temperatureMin + day.temperatureMax) / 2}℃
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
