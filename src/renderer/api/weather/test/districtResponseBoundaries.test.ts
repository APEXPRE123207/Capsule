



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const { mockNetFetch, mockLoadNetworkConfig, mockI18nT, mockLogger } = vi.hoisted(() => ({
  mockNetFetch: vi.fn(),
  mockLoadNetworkConfig: vi.fn(() => ({ timeoutMs: 10000 })),
  mockI18nT: vi.fn((translationKey: string, opts?: { defaultValue?: string;[k: string]: unknown }) => {
    if (!opts?.defaultValue) return translationKey;
    let result = opts.defaultValue;
    Object.entries(opts).forEach(([k, v]) => {
      if (k !== 'defaultValue') result = result.replace(`{{${k}}}`, String(v));
    });
    return result;
  }),
  mockLogger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('../../../store/utils/storage', () => ({
  loadNetworkConfig: mockLoadNetworkConfig,
}));

vi.mock('../../../utils/logger', () => ({
  logger: mockLogger,
}));

vi.mock('../../../i18n', () => ({
  default: { t: mockI18nT },
}));

/* ------------------------------------------------------------------ */
/*  helpers                                                           */
/* ------------------------------------------------------------------ */

const makeSuccessBody = (items: Array<Record<string, unknown>>): string =>
  JSON.stringify({ code: 200, results: items });

beforeEach(() => {
  vi.resetModules();
  mockNetFetch.mockReset();
  mockLoadNetworkConfig.mockReturnValue({ timeoutMs: 10000 });
  vi.stubGlobal('window', { api: { netFetch: mockNetFetch } });
});
afterEach(() => vi.unstubAllGlobals());

describe('district coordinate response boundaries', () => {
  it.each([
    { center: { latitude: '31', lon: '121' }, expected: [31, 121] },
    { center: { latitude: '31', longitude: '121' }, expected: [31, 121] },
    { center: { lat: 'bad', longitude: 121 }, location: '31,121', expected: [31, 121] },
    { center: { lat: 31, lng: 'bad' }, location: '31,121', expected: [31, 121] },
    { center: '181,91', location: '31,121', expected: [31, 121] },
  ])('uses valid aliases or location after invalid center $center', async ({ center, location, expected }) => {
    mockNetFetch.mockResolvedValue({ ok: true, status: 200, body: makeSuccessBody([{ center, location, name: 'City' }]) });
    const api = await import('../adcodeApi');
    expect(await api.resolveDistrictLocationByKeyword('City')).toMatchObject({ latitude: expected[0], longitude: expected[1] });
  });
  it.each([{ code: 200 }, { code: 200, data: 'invalid' }, { code: 200, data: {} }, { code: 200, data: { list: {}, results: {} } }])('rejects responses without a district array %j', async (response) => {
    mockNetFetch.mockResolvedValue({ ok: true, status: 200, body: JSON.stringify(response) });
    const api = await import('../adcodeApi');
    await expect(api.resolveDistrictLocationByKeyword('City')).rejects.toThrow('未查询到');
  });
  it('falls back to translated error code when server messages are absent', async () => {
    mockNetFetch.mockResolvedValue({ ok: true, status: 200, body: '{"code":503}' });
    const api = await import('../adcodeApi');
    await expect(api.fetchDistrictByAdcode({ keyword: 'City' })).rejects.toThrow('503');
  });
  it.each([{ country_code: 'cn', city: 'City' }, { country_code: 'cn' }])('allows missing country and city names %j', async (district) => {
    mockNetFetch.mockResolvedValue({ ok: true, status: 200, body: makeSuccessBody([district]) });
    const api = await import('../adcodeApi');
    expect(await api.resolveDistrictLocationByCoordinates(31, 121)).toEqual({ latitude: 31, longitude: 121, city: 'city' in district ? district.city : '', regionName: '', country: '', countryCode: 'CN' });
  });
});
