

type TranslateFn = (key: string, options?: Record<string, unknown>) => string;

export function abbreviateWeatherDescription(description?: string, t?: TranslateFn): string {
  const text = (description ?? '').trim();
  if (!text) return '';

  const lower = text.toLowerCase();

  const tr = (key: string, fallback: string): string => t?.(key, { defaultValue: fallback }) ?? fallback;

  if (text.includes('雷') || lower.includes('thunder') || lower.includes('storm')) return tr('weatherAbbr.thunder', 'Thunder');
  if (text.includes('冰雹') || text.includes('雹') || lower.includes('hail')) return tr('weatherAbbr.hail', 'Hail');
  if (text.includes('雨夹雪') || lower.includes('sleet') || lower.includes('wintry mix')) return tr('weatherAbbr.sleet', 'Sleet');
  if (text.includes('冻雨') || lower.includes('freezing rain')) return tr('weatherAbbr.freezingRain', '冻雨');
  if (text.includes('暴雪') || lower.includes('blizzard')) return tr('weatherAbbr.snow', '降雪');
  if (text.includes('雪') || lower.includes('snow')) return tr('weatherAbbr.snow', '降雪');
  if (text.includes('特大暴雨') || text.includes('暴雨') || lower.includes('torrential rain') || lower.includes('heavy rain') || lower.includes('downpour')) return tr('weatherAbbr.heavyRain', 'Heavy rain');
  if (text.includes('阵雨') || lower.includes('shower')) return tr('weatherAbbr.shower', 'Showers');
  if (text.includes('毛毛雨') || text.includes('细雨') || lower.includes('drizzle')) return tr('weatherAbbr.drizzle', '毛毛雨');
  if (text.includes('雨') || lower.includes('rain')) return tr('weatherAbbr.rain', '降雨');
  if (text.includes('沙尘暴') || text.includes('扬沙') || lower.includes('sandstorm') || lower.includes('blowing sand')) return tr('weatherAbbr.sandstorm', '沙尘暴');
  if (text.includes('霾') || lower.includes('haze') || lower.includes('smog')) return tr('weatherAbbr.haze', 'Haze');
  if (text.includes('雾') || lower.includes('fog') || lower.includes('mist') || lower.includes('dust') || lower.includes('sand')) return tr('weatherAbbr.fog', 'Fog');
  if (text.includes('大风') || text.includes('强风') || lower.includes('wind') || lower.includes('breeze') || lower.includes('gale')) return tr('weatherAbbr.wind', 'Windy');
  if (text.includes('高温') || text.includes('炎热') || lower.includes('hot')) return tr('weatherAbbr.hot', '高温');
  if (text.includes('低温') || text.includes('寒冷') || lower.includes('cold') || lower.includes('freezing')) return tr('weatherAbbr.cold', '低温');
  if (text.includes('阴') || lower.includes('overcast')) return tr('weatherAbbr.overcast', '阴天');
  if (text.includes('多云') || text.includes('云') || lower.includes('cloud')) return tr('weatherAbbr.cloudy', 'Cloudy');
  if (text.includes('晴') || lower.includes('sunny') || lower.includes('clear')) return tr('weatherAbbr.sunny', '晴天');
  if (text.includes('未知') || lower === 'unknown' || lower === 'n/a') return tr('weatherAbbr.unknown', 'Unknown');

  return text;
}
