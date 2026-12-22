

import { loadNetworkConfig } from '../../store/utils/storage';
import { logger } from '../../utils/logger';
import type { LocationInfo } from './types/LocationInfo';

export type { LocationInfo };

export async function fetchLocation(): Promise<LocationInfo> {
  const { timeoutMs } = loadNetworkConfig();
  const url = 'http://ip-api.com/json/?fields=lat,lon,city,regionName,country,countryCode,region,status&lang=en';
  const headers: Record<string, string> = {};
  const body = '';
  logger.info('[LocationApi] request', { url, headers, body, timeoutMs });
  const resp = await window.api.netFetch(url, { timeoutMs });
  logger.info('[LocationApi] response', { url, status: resp.status, ok: resp.ok, body: resp.body });
  if (!resp.ok) {
    throw new Error(`Location API HTTP ${resp.status}: ${resp.body.slice(0, 200)}`);
  }
  const data = JSON.parse(resp.body) as {
    lat: number;
    lon: number;
    city: string;
    regionName: string;
    country: string;
    countryCode?: string;
    region?: string;
    status?: string;
  };

  if (data.status === 'fail' || !Number.isFinite(data.lat) || !Number.isFinite(data.lon)) {
    throw new Error('Location API returned invalid location');
  }

  return {
    latitude: data.lat,
    longitude: data.lon,
    city: data.city,
    regionName: data.regionName,
    country: data.country,
    countryCode: typeof data.countryCode === 'string' && /^[A-Z]{2}$/.test(data.countryCode) ? data.countryCode : undefined,
    regionCode: typeof data.region === 'string' ? data.region : undefined,
  };
}
