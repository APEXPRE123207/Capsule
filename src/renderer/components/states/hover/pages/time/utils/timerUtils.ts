

export function padZero(value: number): string {
  return value < 10 ? `0${value}` : `${value}`;
}

export function getTimeParts(totalSeconds: number): { h: number; m: number; s: number } {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return { h, m, s };
}
