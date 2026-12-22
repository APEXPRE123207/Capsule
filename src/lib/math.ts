// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
// Safe recursive-descent mathematical evaluator (zero eval / Function).

export function evalMath(expr: string): number {
  const tokens: string[] = [];
  const re = /\s*(\d+(?:\.\d+)?|\.\d+|[a-zA-Z]+|[+\-*/^%()])\s*/g;
  let m: RegExpExecArray | null;
  let lastEnd = 0;
  while ((m = re.exec(expr)) !== null) {
    if (m.index !== lastEnd) throw new Error('Invalid character');
    lastEnd = re.lastIndex;
    tokens.push(m[1]);
  }
  if (lastEnd !== expr.length) throw new Error('Invalid syntax');
  let i = 0;
  const peek = () => tokens[i];
  const next = () => tokens[i++];

  function parseExpr(): number {
    let left = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = next();
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }
  function parseTerm(): number {
    let left = parsePower();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = next();
      const right = parsePower();
      if (op === '*') left *= right;
      else if (op === '/') {
        if (right === 0) throw new Error('Division by zero');
        left /= right;
      } else {
        left %= right;
      }
    }
    return left;
  }
  function parsePower(): number {
    const base = parseUnary();
    if (peek() === '^') {
      next();
      return Math.pow(base, parsePower());
    }
    return base;
  }
  function parseUnary(): number {
    if (peek() === '-') { next(); return -parseUnary(); }
    if (peek() === '+') { next(); return parseUnary(); }
    return parsePrimary();
  }
  function parsePrimary(): number {
    const t = next();
    if (t === undefined) throw new Error('Unexpected end');
    if (t === '(') {
      const val = parseExpr();
      if (next() !== ')') throw new Error('Missing )');
      return val;
    }
    if (/^\d|\./.test(t)) return Number(t);
    const low = t.toLowerCase();
    if (low === 'pi') return Math.PI;
    if (low === 'e') return Math.E;
    const fns: Record<string, (x: number) => number> = {
      sin: Math.sin, cos: Math.cos, tan: Math.tan,
      asin: Math.asin, acos: Math.acos, atan: Math.atan,
      sqrt: Math.sqrt, ln: Math.log, log: Math.log10,
      abs: Math.abs, exp: Math.exp,
    };
    const fn = fns[low];
    if (fn) {
      if (next() !== '(') throw new Error('Expected (');
      const arg = parseExpr();
      if (next() !== ')') throw new Error('Missing )');
      return fn(arg);
    }
    throw new Error(`Unknown: ${t}`);
  }
  const result = parseExpr();
  if (i !== tokens.length) throw new Error('Unexpected trailing input');
  if (!Number.isFinite(result)) throw new Error('Result not finite');
  return Number(result.toPrecision(12));
}
