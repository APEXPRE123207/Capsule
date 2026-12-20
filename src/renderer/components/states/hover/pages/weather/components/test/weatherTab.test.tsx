



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { byClass, invoke, text } from '../../../../../test/tree';

import { WeatherTab } from '../WeatherTab';
import type { TreeElement } from '../../../../../test/tree';
const slots = vi.hoisted(() => ({ cursor: 0, values: [] as unknown[], effects: [] as Array<() => unknown> }));
vi.mock('react', async (importOriginal) => { const actual = await importOriginal<typeof import('react')>(); const { mockHooks } = await import('../../../../../test/hooks'); return mockHooks(actual, slots); });
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }) }));
beforeEach(() => { slots.cursor = 0; slots.values = []; slots.effects = []; });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

const model = vi.hoisted(() => ({ store: { weather: { description: 'Clear', temperature: 25, iconCode: 1, forecast: [] as Array<{ description: string; iconCode: number; temperatureMin: number; temperatureMax: number; precipitationProbability: number; windSpeed: number }> }, location: null as null | { city: string; latitude: number; longitude: number }, fetchWeatherData: vi.fn().mockResolvedValue(undefined) } }));
vi.mock('../../../../../../../store/slices', () => ({ default: (selector: (state: typeof model.store) => unknown) => selector(model.store) }));
beforeEach(() => { model.store.location = null; model.store.weather.forecast = []; });
describe('WeatherTab', () => {
  it('renders current weather with missing location fallback', () => { expect(text(((WeatherTab() as TreeElement)))).toContain('25°'); expect(text(((WeatherTab() as TreeElement)))).toContain('hover.weather.unknownCity'); });
  it('renders coordinates and forecast average temperature', () => { model.store.location = { city: 'Beijing', latitude: 39.9, longitude: 116.4 }; model.store.weather.forecast = [{ description: 'Clear', iconCode: 1, temperatureMin: 10, temperatureMax: 20, precipitationProbability: 0, windSpeed: 2 }]; const root = ((WeatherTab() as TreeElement)); expect(text(root)).toContain('Beijing'); expect(text(root)).toContain('39.90°N 116.40°E'); expect(text(root)).toContain('15℃'); });
  it('refreshes once while busy and clears the spinner after completion', async () => { let resolve!: () => void; model.store.fetchWeatherData.mockReturnValue(new Promise<void>((done) => { resolve = done; })); const root = ((WeatherTab() as TreeElement)); const pending = invoke(byClass(root, 'weather-tab-icon'), 'onClick'); slots.cursor = 0; const busy = ((WeatherTab() as TreeElement)); expect(byClass(busy, 'weather-tab-icon').props.className).toContain('spinning'); await invoke(byClass(busy, 'weather-tab-icon'), 'onClick'); expect(model.store.fetchWeatherData).toHaveBeenCalledExactlyOnceWith(undefined, true); resolve(); await pending; expect(slots.values[0]).toBe(false); });
  it('replaces broken icons and prevents fallback recursion', () => { const target = { onerror: vi.fn() as unknown, src: '' }; invoke(byClass(((WeatherTab() as TreeElement)), 'weather-tab-icon'), 'onError', { currentTarget: target }); expect(target.onerror).toBeNull(); expect(target.src).not.toBe(''); });
});
