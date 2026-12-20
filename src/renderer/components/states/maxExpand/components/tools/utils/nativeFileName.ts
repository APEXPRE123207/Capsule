

export default function normalizeNativeFileName(value: unknown, fallback: string): string {
  if (typeof value === 'string') return value || fallback;
  if (value && typeof value === 'object' && 'Windows' in value) {
    const units = value.Windows;
    if (Array.isArray(units) && units.every((unit: unknown) => typeof unit === 'number' && Number.isInteger(unit) && unit >= 0 && unit <= 0xffff)) {
      return units.map((unit: number) => String.fromCharCode(unit)).join('') || fallback;
    }
  }
  return fallback;
}
