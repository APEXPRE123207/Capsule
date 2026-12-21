// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
// Pure-TS ISO/IEC 18004 QR Code encoder (Byte mode, EC Level M, Versions 1-6).

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

const gfMul = (a: number, b: number) => (a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]]);

function rsGenerator(degree: number): number[] {
  let g = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(g.length + 1).fill(0);
    for (let j = 0; j < g.length; j++) {
      next[j] ^= g[j];
      next[j + 1] ^= gfMul(g[j], GF_EXP[i]);
    }
    g = next;
  }
  return g;
}

function rsRemainder(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGenerator(ecCount);
  const res = new Uint8Array(data.length + ecCount);
  res.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) res[i + j] ^= gfMul(gen[j], coef);
    }
  }
  return res.slice(data.length);
}

const VERSIONS_M: Array<[number, number, number, number, number[]]> = [
  [1, 16, 10, 1, []],
  [2, 28, 16, 1, [6, 18]],
  [3, 44, 26, 1, [6, 22]],
  [4, 64, 18, 2, [6, 26]],
  [5, 86, 24, 2, [6, 30]],
  [6, 108, 16, 4, [6, 34]],
];

function bchFormat(mask: number): number {
  const data = mask;
  let v = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((v >>> i) & 1) v ^= 0x537 << (i - 10);
  }
  return ((data << 10) | v) ^ 0x5412;
}

export function drawQrCanvas(canvas: HTMLCanvasElement, text: string, px = 216): void {
  const bytes = new TextEncoder().encode(text);
  const spec = VERSIONS_M.find(([, dataCw]) => bytes.length + 2 <= dataCw);
  if (!spec) throw new Error('Text too long for QR (max ~106 UTF-8 bytes)');
  const [ver, dataCw, ecPerBlock, blocks, aligns] = spec;
  const size = ver * 4 + 17;

  const bits: number[] = [];
  const push = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, 8);
  for (const b of bytes) push(b, 8);
  push(0, Math.min(4, dataCw * 8 - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let cw = 0;
    for (let j = 0; j < 8; j++) cw = (cw << 1) | bits[i + j];
    codewords.push(cw);
  }
  const pads = [0xec, 0x11];
  let pi = 0;
  while (codewords.length < dataCw) codewords.push(pads[pi++ % 2]);

  const blockSize = dataCw / blocks;
  const dBlocks: Uint8Array[] = [];
  const eBlocks: Uint8Array[] = [];
  for (let i = 0; i < blocks; i++) {
    const slice = Uint8Array.from(codewords.slice(i * blockSize, (i + 1) * blockSize));
    dBlocks.push(slice);
    eBlocks.push(rsRemainder(slice, ecPerBlock));
  }
  const stream: number[] = [];
  for (let i = 0; i < blockSize; i++) for (let b = 0; b < blocks; b++) stream.push(dBlocks[b][i]);
  for (let i = 0; i < ecPerBlock; i++) for (let b = 0; b < blocks; b++) stream.push(eBlocks[b][i]);

  const mat = Array.from({ length: size }, () => new Uint8Array(size));
  const res = Array.from({ length: size }, () => new Uint8Array(size));
  const setMod = (r: number, c: number, v: boolean | number, lock = true) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    mat[r][c] = v ? 1 : 0;
    if (lock) res[r][c] = 1;
  };
  const finder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
      const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
      const dark = inBox && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
      setMod(r0 + r, c0 + c, dark);
    }
  };
  finder(0, 0);
  finder(0, size - 7);
  finder(size - 7, 0);
  for (let i = 8; i < size - 8; i++) {
    setMod(6, i, i % 2 === 0);
    setMod(i, 6, i % 2 === 0);
  }
  for (const ar of aligns) for (const ac of aligns) {
    if ((ar === 6 && ac === 6) || (ar === 6 && ac === size - 7) || (ar === size - 7 && ac === 6)) continue;
    for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) {
      setMod(ar + r, ac + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
    }
  }
  setMod(4 * ver + 9, 8, 1);
  for (let i = 0; i < 9; i++) {
    res[8][i] = 1;
    res[i][8] = 1;
    if (i < 8) res[8][size - 1 - i] = 1;
    if (i < 7) res[size - 1 - i][8] = 1;
  }

  let bitIdx = 0;
  const totalBits = stream.length * 8;
  let up = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let rowStep = 0; rowStep < size; rowStep++) {
      const r = up ? size - 1 - rowStep : rowStep;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (res[r][c]) continue;
        let bit = 0;
        if (bitIdx < totalBits) {
          bit = (stream[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
        }
        if ((r + c) % 2 === 0) bit ^= 1;
        mat[r][c] = bit;
      }
    }
    up = !up;
  }

  const fmt = bchFormat(0);
  const fbit = (i: number) => (fmt >>> i) & 1;
  const tl = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
  for (let i = 0; i < 15; i++) mat[tl[i][0]][tl[i][1]] = fbit(14 - i);
  for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = fbit(14 - i);
  for (let i = 0; i < 8; i++) mat[8][size - 8 + i] = fbit(7 - i);

  const quiet = 3;
  const total = size + quiet * 2;
  const cell = Math.max(2, Math.floor(px / total));
  canvas.width = total * cell;
  canvas.height = total * cell;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#0f172a';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (mat[r][c]) ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
    }
  }
}
