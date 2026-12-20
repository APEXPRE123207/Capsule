

export type UnitCategory = 'length' | 'area' | 'volume' | 'mass' | 'temperature' | 'time' | 'speed';
export interface UnitDefinition { id: string; symbol: string; category: UnitCategory; factor: number; offset?: number }
export const CONVERSION_UNITS: UnitDefinition[] = [
  ...[['m', 'm', 1], ['cm', 'cm', .01], ['mm', 'mm', .001], ['km', 'km', 1000], ['in', 'in', .0254], ['ft', 'ft', .3048], ['mi', 'mi', 1609.344]].map(([id, symbol, factor]) => ({ id, symbol, factor, category: 'length' })),
  ...[['m2', 'm²', 1], ['cm2', 'cm²', .0001], ['km2', 'km²', 1e6], ['ha', 'ha', 10000], ['ft2', 'ft²', .09290304], ['acre', 'acre', 4046.8564224]].map(([id, symbol, factor]) => ({ id, symbol, factor, category: 'area' })),
  ...[['l', 'L', .001], ['ml', 'mL', .000001], ['m3', 'm³', 1], ['gal', 'gal (US)', .003785411784]].map(([id, symbol, factor]) => ({ id, symbol, factor, category: 'volume' })),
  ...[['kg', 'kg', 1], ['g', 'g', .001], ['mg', 'mg', .000001], ['t', 't', 1000], ['lb', 'lb', .45359237], ['oz', 'oz', .028349523125]].map(([id, symbol, factor]) => ({ id, symbol, factor, category: 'mass' })),
  { id: 'c', symbol: '°C', category: 'temperature', factor: 1, offset: 273.15 },
  { id: 'f', symbol: '°F', category: 'temperature', factor: 5 / 9, offset: 273.15 - 32 * 5 / 9 },
  { id: 'k', symbol: 'K', category: 'temperature', factor: 1 },
  ...[['s', 's', 1], ['min', 'min', 60], ['h', 'h', 3600], ['d', 'd', 86400]].map(([id, symbol, factor]) => ({ id, symbol, factor, category: 'time' })),
  ...[['ms', 'm/s', 1], ['kmh', 'km/h', 1 / 3.6], ['mph', 'mph', .44704], ['kn', 'kn', 1852 / 3600]].map(([id, symbol, factor]) => ({ id, symbol, factor, category: 'speed' })),
] as UnitDefinition[];

export function convertUnit(value: number, fromId: string, toId: string): number {
  const from = CONVERSION_UNITS.find((unit) => unit.id === fromId);
  const to = CONVERSION_UNITS.find((unit) => unit.id === toId);
  if (!Number.isFinite(value) || !from || !to || from.category !== to.category) throw new Error('Invalid unit conversion');
  const base = value * from.factor + (from.offset ?? 0);
  if (from.category === 'temperature' && base < -1e-10) throw new Error('Below absolute zero');
  const result = (base - (to.offset ?? 0)) / to.factor;
  if (!Number.isFinite(result)) throw new Error('Conversion overflow');
  return result;
}
