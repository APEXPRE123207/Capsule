

import type { TFunction } from 'i18next';

export function getWeekLabel(index: number, t: TFunction): string {
  return index === 0
    ? t('hover.weather.week.tomorrow', { defaultValue: 'Tmr' })
    : t('hover.weather.week.dayAfterTomorrow', { defaultValue: 'D+2' });
}

export function getWeatherIconPath(iconCode: number, isDay: boolean): string {
  const suffix = isDay ? 'd' : 'n';
  return `../icon/${iconCode}${suffix}_big.png`;
}

export function getWeatherSmallIconPath(iconCode: number, isDay: boolean): string {
  const suffix = isDay ? 'd' : 'n';
  return `../icon/${iconCode}${suffix}.png`;
}

export function formatPrecipitationText(value: number, t: TFunction): string {
  return value < 0 ? ` ${t('hover.weather.na', { defaultValue: 'N/A' })}` : `${value}%`;
}

export function formatWindText(value: number, t: TFunction): string {
  return value < 0 ? ` ${t('hover.weather.na', { defaultValue: 'N/A' })}` : `${value}m/s`;
}
