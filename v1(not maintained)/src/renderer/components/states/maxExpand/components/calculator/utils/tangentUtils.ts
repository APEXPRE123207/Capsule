

export interface TangentPoint { x: number; y: number; slope: number }

export function estimateTangent(evaluate: (x: number) => number, x: number): TangentPoint | null {
  if (!Number.isFinite(x)) return null;
  try {
    const y = evaluate(x);
    if (!Number.isFinite(y)) return null;
    let h = Math.pow(Number.EPSILON, .25) * Math.max(1, Math.abs(x));
    for (let iteration = 0; iteration < 4; iteration += 1, h /= 2) {
      if (x + h / 4 === x || x - h / 4 === x) return null;
      const left = [evaluate(x - h), evaluate(x - h / 2), evaluate(x - h / 4)];
      const right = [evaluate(x + h), evaluate(x + h / 2), evaluate(x + h / 4)];
      if (![...left, ...right].every(Number.isFinite)) return null;
      const dl = left.map((sample, index) => (y - sample) / (h / (2 ** index)));
      const dr = right.map((sample, index) => (sample - y) / (h / (2 ** index)));
      const leftSlope = 2 * dl[2] - dl[1]; const rightSlope = 2 * dr[2] - dr[1];
      const previousLeft = 2 * dl[1] - dl[0]; const previousRight = 2 * dr[1] - dr[0];
      const scale = Math.max(1, Math.abs(leftSlope), Math.abs(rightSlope));
      const roundoff = 32 * Number.EPSILON * Math.max(1, Math.abs(y), ...left.map(Math.abs), ...right.map(Math.abs)) / (h / 4);
      const tolerance = 1e-5 * scale + roundoff;
      const error = Math.max(Math.abs(leftSlope - rightSlope), Math.abs(leftSlope - previousLeft), Math.abs(rightSlope - previousRight));
      const slope = (leftSlope + rightSlope) / 2;
      if (Number.isFinite(slope) && error <= tolerance) return { x, y, slope };
    }
  } catch { return null; }
  return null;
}

export function clipTangent(tangent: TangentPoint, xDomain: readonly number[], yDomain: readonly number[]): [[number, number], [number, number]] | null {
  const { x, y, slope } = tangent;
  let left = Math.min(...xDomain); let right = Math.max(...xDomain);
  const bottom = Math.min(...yDomain); const top = Math.max(...yDomain);
  if (![x, y, slope, left, right, bottom, top].every(Number.isFinite) || left >= right || bottom >= top) return null;
  if (slope === 0) return y < bottom || y > top ? null : [[left, y], [right, y]];
  const a = x + (bottom - y) / slope; const b = x + (top - y) / slope;
  left = Math.max(left, Math.min(a, b)); right = Math.min(right, Math.max(a, b));
  if (left >= right) return null;
  const at = (value: number): number => Math.max(bottom, Math.min(top, y + slope * (value - x)));
  return [[left, at(left)], [right, at(right)]];
}
