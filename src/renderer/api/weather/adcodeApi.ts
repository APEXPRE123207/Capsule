

/**
 * @file adcodeApi.ts
       
 */

import { loadNetworkConfig } from '../../store/utils/storage';
import { logger } from '../../utils/logger';
import i18n from '../../i18n';
import type { DistrictQueryParams, DistrictItem, DistrictResolvedLocation, DistrictQueryResult } from './types/District';
import type { LocationInfo } from './types/LocationInfo';

export type { DistrictQueryParams, DistrictItem, DistrictResolvedLocation, DistrictQueryResult };

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number(value.trim());
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function parseCoordinateObject(value: unknown): { latitude: number; longitude: number } | null {
  if (!value || typeof value !== 'object') return null;
  const obj = value as Record<string, unknown>;
  const latitude = toFiniteNumber(obj.lat) ?? toFiniteNumber(obj.latitude);
  const longitude = toFiniteNumber(obj.lng) ?? toFiniteNumber(obj.lon) ?? toFiniteNumber(obj.longitude);
  if (latitude === null || longitude === null) return null;
  return { latitude, longitude };
}

function parseCoordinateText(value: unknown): { latitude: number; longitude: number } | null {
  if (typeof value !== 'string') return null;
  const parts = value.split(',').map((part) => part.trim());
  if (parts.length < 2) return null;
  const first = toFiniteNumber(parts[0]);
  const second = toFiniteNumber(parts[1]);
  if (first === null || second === null) return null;

  if (Math.abs(first) <= 90 && Math.abs(second) <= 180) {
    return { latitude: first, longitude: second };
  }
  if (Math.abs(first) <= 180 && Math.abs(second) <= 90) {
    return { latitude: second, longitude: first };
  }
  return null;
}

function extractDistrictItems(result: DistrictQueryResult): DistrictItem[] {
  if (Array.isArray(result.results)) return result.results;
  const payload = result.data;
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === 'object') {
    const objectPayload = payload as Record<string, unknown>;
    if (Array.isArray(objectPayload.list)) return objectPayload.list as DistrictItem[];
    if (Array.isArray(objectPayload.results)) return objectPayload.results as DistrictItem[];
  }
  return [];
}

function resolveDistrictCoordinates(item: DistrictItem): { latitude: number; longitude: number } | null {
  const latitude = toFiniteNumber(item.lat) ?? toFiniteNumber(item.latitude);
  const longitude = toFiniteNumber(item.lng) ?? toFiniteNumber(item.lon) ?? toFiniteNumber(item.longitude);
  if (latitude !== null && longitude !== null) return { latitude, longitude };

  const fromCenter = parseCoordinateText(item.center);
  if (fromCenter) return fromCenter;
  const fromCenterObject = parseCoordinateObject(item.center);
  if (fromCenterObject) return fromCenterObject;
  const fromLocation = parseCoordinateText(item.location);
  if (fromLocation) return fromLocation;
  return null;
}

export async function fetchDistrictByAdcode(params: DistrictQueryParams): Promise<DistrictQueryResult> {
  const { timeoutMs } = loadNetworkConfig();

  const query = new URLSearchParams();
  if (Number.isFinite(params.lat) && Number.isFinite(params.lng)) {
    query.set('lat', String(params.lat));
    query.set('lng', String(params.lng));
  }
  if (typeof params.limit === 'number') query.set('limit', String(params.limit));
  if (params.adcode?.trim()) query.set('adcode', params.adcode.trim());
  const keywordText = params.keyword?.trim() || params.keywords?.trim() || '';
  if (keywordText) {
    query.set('keyword', keywordText);
    query.set('keywords', keywordText);
  }
  if (typeof params.subdistrict === 'number') query.set('subdistrict', String(params.subdistrict));
  if (typeof params.page === 'number' && params.page > 0) query.set('page', String(Math.floor(params.page)));
  if (typeof params.pageSize === 'number' && params.pageSize > 0) query.set('page_size', String(Math.floor(params.pageSize)));

  if (![...query.keys()].length) {
    throw new Error(i18n.t('settings.weather.adcode.missingParams', { defaultValue: 'District API is missing query params (adcode or keyword)' }));
  }

  const url = `https://uapis.cn/api/v1/misc/district?${query.toString()}`;
  logger.info('[AdcodeApi] request', { url, timeoutMs, query: Object.fromEntries(query.entries()) });

  const resp = await window.api.netFetch(url, { timeoutMs });
  logger.info('[AdcodeApi] response', { url, status: resp.status, ok: resp.ok, body: resp.body });

  if (!resp.ok) {
    throw new Error(i18n.t('settings.weather.adcode.httpError', {
      defaultValue: 'Adcode API HTTP {{status}}: {{body}}',
      status: resp.status,
      body: resp.body.slice(0, 200),
    }));
  }

  if (resp.body.trimStart().startsWith('<')) {
    throw new Error(i18n.t('settings.weather.adcode.nonJson', { defaultValue: 'Adcode API returned non-JSON content, please check your network' }));
  }

  const parsed = JSON.parse(resp.body) as DistrictQueryResult;
  if (typeof parsed.code === 'number' && parsed.code !== 200) {
    throw new Error(parsed.msg || parsed.message || i18n.t('settings.weather.adcode.errorCode', {
      defaultValue: 'Adcode API returned error code {{code}}',
      code: parsed.code,
    }));
  }

  return parsed;
}

export async function resolveDistrictLocationByKeyword(keyword: string): Promise<DistrictResolvedLocation> {
  const text = keyword.trim();
  if (!text) throw new Error(i18n.t('settings.weather.adcode.emptyKeyword', { defaultValue: 'Please enter a city name' }));

  const result = await fetchDistrictByAdcode({ keyword: text, subdistrict: 0, page: 1, pageSize: 10 });
  const list = extractDistrictItems(result);
  if (!list.length) {
    throw new Error(i18n.t('settings.weather.adcode.notFound', { defaultValue: 'No matching city found, try a more complete name' }));
  }

  const normalized = text.toLowerCase();
  const scored = list
    .map((item) => {
      const name = typeof item.name === 'string' ? item.name : '';
      const coords = resolveDistrictCoordinates(item);
      if (!coords) return null;
      const score = name.toLowerCase() === normalized ? 2 : (name.includes(text) ? 1 : 0);
      return { item, coords, score };
    })
    .filter((value): value is { item: DistrictItem; coords: { latitude: number; longitude: number }; score: number } => Boolean(value))
    .sort((a, b) => b.score - a.score);

  if (!scored.length) {
    throw new Error(i18n.t('settings.weather.adcode.noCoords', { defaultValue: 'Query result is missing coordinates' }));
  }

  const best = scored[0];
  const name = typeof best.item.name === 'string' ? best.item.name : text;
  return {
    latitude: best.coords.latitude,
    longitude: best.coords.longitude,
    city: name,
    adcode: typeof best.item.adcode === 'string' ? best.item.adcode : undefined,
  };
}

export async function resolveDistrictLocationByCoordinates(latitude: number, longitude: number): Promise<LocationInfo> {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error('Invalid custom location coordinates');
  }
  const result = await fetchDistrictByAdcode({ lat: latitude, lng: longitude, limit: 1 });
  const nearest = extractDistrictItems(result)[0];
  const countryCode = typeof nearest?.country_code === 'string' ? nearest.country_code.trim().toUpperCase() : '';
  if (!/^[A-Z]{2}$/.test(countryCode)) throw new Error('District lookup returned no country code');
  return {
    latitude,
    longitude,
    city: typeof nearest.city === 'string' ? nearest.city : (typeof nearest.name === 'string' ? nearest.name : ''),
    regionName: typeof nearest.province === 'string' ? nearest.province : '',
    country: typeof nearest.country === 'string' ? nearest.country : '',
    countryCode,
  };
}
