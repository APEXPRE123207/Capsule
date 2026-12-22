

export interface RootSearchResult { roots: number[]; identicallyZero: boolean }

export function findRealRoots(evaluate: (x: number) => number, lower: number, upper: number): RootSearchResult {
  if (!Number.isFinite(lower) || !Number.isFinite(upper) || lower >= upper || !Number.isFinite(upper - lower)) throw new Error('Invalid range');
  let sampleError: unknown;
  const sample = (x: number): number => { try { const value = evaluate(x); return Number.isFinite(value) ? value : NaN; } catch (error) { sampleError = error; return NaN; } };
  const count = 512; const step = (upper - lower) / count;
  const points = Array.from({ length: count + 1 }, (_, index) => { const x = lower + index * step; return { x, y: sample(x) }; });
  if (points.every((point) => !Number.isFinite(point.y))) throw sampleError instanceof Error ? sampleError : new Error('Non-finite result');
  if (points.every((point) => point.y === 0)) return { roots: [], identicallyZero: true };
  const roots: number[] = [];
  const add = (x: number): void => {
    if (x >= lower && x <= upper && Math.abs(sample(x)) <= 1e-8 && !roots.some((root) => Math.abs(root - x) <= 1e-5) && roots.length < 100) roots.push(x);
  };
  points.forEach((point, index) => {
    if (point.y === 0) add(point.x);
    const next = points[index + 1];
    if (next && Number.isFinite(point.y) && Number.isFinite(next.y) && Math.sign(point.y) !== Math.sign(next.y)) {
      let a = point.x; let b = next.x; let fa = point.y;
      for (let iteration = 0; iteration < 70; iteration += 1) {
        const middle = (a + b) / 2; const value = sample(middle);
        if (!Number.isFinite(value)) break;
        if (value === 0) { a = middle; b = middle; break; }
        if (Math.sign(value) === Math.sign(fa)) { a = middle; fa = value; } else b = middle;
      }
      add((a + b) / 2);
    }
    
    const before = points[index - 1];
    if (!before || !next || !Number.isFinite(point.y) || Math.abs(point.y) > Math.abs(before.y) || Math.abs(point.y) > Math.abs(next.y)) return;
    let x = point.x;
    for (let iteration = 0; iteration < 40; iteration += 1) {
      const value = sample(x); const h = 1e-5 * Math.max(1, Math.abs(x));
      const slope = (sample(x + h) - sample(x - h)) / (2 * h);
      if (!Number.isFinite(slope) || slope === 0) break;
      const candidate = x - value / slope;
      if (!Number.isFinite(candidate) || candidate < lower || candidate > upper) break;
      const change = Math.abs(candidate - x); x = candidate;
      if (change < 1e-10) break;
    }
    add(x);
  });
  return { roots: roots.sort((a, b) => a - b), identicallyZero: false };
}
