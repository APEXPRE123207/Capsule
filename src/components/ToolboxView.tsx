// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Calculator, Code2, Copy, Download, FolderOpen, Hash, Palette, QrCode } from 'lucide-react';
import { hexToRgb, invoke } from '../lib/ipc';
import { evalMath } from '../lib/math';
import { drawQrCanvas } from '../lib/qr';

type ToolTab = 'calc' | 'qr' | 'hash' | 'color' | 'units' | 'encode';

interface ToolboxViewProps {
  onNotify: (title: string, body: string) => void;
}

const LENGTH_TO_M: Record<string, number> = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  km: 1000,
  in: 0.0254,
  ft: 0.3048,
  yd: 0.9144,
  mi: 1609.344,
};

const MASS_TO_KG: Record<string, number> = {
  mg: 0.000001,
  g: 0.001,
  kg: 1,
  t: 1000,
  oz: 0.028349523125,
  lb: 0.45359237,
};

const DATA_TO_B: Record<string, number> = {
  B: 1,
  KB: 1024,
  MB: 1024 ** 2,
  GB: 1024 ** 3,
  TB: 1024 ** 4,
};

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn: h = (gn - bn) / d + (gn < bn ? 6 : 0); break;
      case gn: h = (bn - rn) / d + 2; break;
      default: h = (rn - gn) / d + 4;
    }
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

export function ToolboxView({ onNotify }: ToolboxViewProps) {
  const [tab, setTab] = useState<ToolTab>('calc');

  // Calculator
  const [expr, setExpr] = useState('');
  const [calcResult, setCalcResult] = useState('0');
  const [calcHistory, setCalcHistory] = useState<Array<{ expr: string; res: string }>>([]);

  // QR
  const [qrText, setQrText] = useState('https://github.com/APEXPRE123207');
  const [qrError, setQrError] = useState('');
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Hash
  const [hashPath, setHashPath] = useState('');
  const [hashAlgo, setHashAlgo] = useState<'sha256' | 'sha1' | 'md5'>('sha256');
  const [hashOut, setHashOut] = useState('');
  const [hashBusy, setHashBusy] = useState(false);

  // Color
  const [colorHex, setColorHex] = useState('#38bdf8');

  // Units
  const [unitCat, setUnitCat] = useState<'length' | 'mass' | 'temp' | 'data'>('length');
  const [unitVal, setUnitVal] = useState('1');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');

  // Encoding / Dev Utilities
  const [encIn, setEncIn] = useState('');
  const [encOut, setEncOut] = useState('');

  useEffect(() => {
    if (tab !== 'qr' || !qrCanvasRef.current) return;
    const text = qrText.trim();
    if (!text) {
      setQrError('Enter text or a URL to encode.');
      return;
    }
    try {
      drawQrCanvas(qrCanvasRef.current, text, 196);
      setQrError('');
    } catch (err) {
      setQrError(err instanceof Error ? err.message : String(err));
    }
  }, [tab, qrText]);

  const runCalc = () => {
    const clean = expr.trim();
    if (!clean) return;
    try {
      const res = String(evalMath(clean));
      setCalcResult(res);
      setCalcHistory((prev) => [{ expr: clean, res }, ...prev.slice(0, 11)]);
    } catch (err) {
      setCalcResult(err instanceof Error ? err.message : 'Error');
    }
  };

  const downloadQr = async () => {
    const canvas = qrCanvasRef.current;
    if (!canvas || qrError) return;
    try {
      const ok = await invoke<boolean>('save_screenshot', { dataUrl: canvas.toDataURL('image/png') });
      if (ok) onNotify('QR Saved', 'Exported QR code as PNG.');
    } catch (err) {
      onNotify('Save Failed', String(err));
    }
  };

  const pickHashFile = async () => {
    const files = await invoke<string[]>('pick_files', { multi: false }).catch(() => []);
    if (!files?.length) return;
    setHashPath(files[0]);
    setHashBusy(true);
    setHashOut('');
    try {
      const digest = await invoke<string>('file_hash', { path: files[0], algorithm: hashAlgo });
      setHashOut(digest);
    } catch (err) {
      setHashOut(`Error: ${err}`);
    } finally {
      setHashBusy(false);
    }
  };

  const recomputeHash = async (algo: 'sha256' | 'sha1' | 'md5') => {
    setHashAlgo(algo);
    if (!hashPath) return;
    setHashBusy(true);
    try {
      const digest = await invoke<string>('file_hash', { path: hashPath, algorithm: algo });
      setHashOut(digest);
    } catch (err) {
      setHashOut(`Error: ${err}`);
    } finally {
      setHashBusy(false);
    }
  };

  const [r, g, b] = hexToRgb(colorHex);
  const [h, s, l] = rgbToHsl(r, g, b);
  const rgbStr = `rgb(${r}, ${g}, ${b})`;
  const hslStr = `hsl(${h}, ${s}%, ${l}%)`;

  const unitOptions =
    unitCat === 'length'
      ? Object.keys(LENGTH_TO_M)
      : unitCat === 'mass'
        ? Object.keys(MASS_TO_KG)
        : unitCat === 'data'
          ? Object.keys(DATA_TO_B)
          : ['C', 'F', 'K'];

  const convertUnit = (): string => {
    const num = Number(unitVal);
    if (!Number.isFinite(num)) return '—';
    if (unitCat === 'temp') {
      const c = fromUnit === 'C' ? num : fromUnit === 'F' ? ((num - 32) * 5) / 9 : num - 273.15;
      const out = toUnit === 'C' ? c : toUnit === 'F' ? (c * 9) / 5 + 32 : c + 273.15;
      return out.toFixed(2);
    }
    const table = unitCat === 'length' ? LENGTH_TO_M : unitCat === 'mass' ? MASS_TO_KG : DATA_TO_B;
    const base = num * (table[fromUnit] || 1);
    const out = base / (table[toUnit] || 1);
    return Number(out.toPrecision(8)).toString();
  };

  const switchUnitCat = (cat: 'length' | 'mass' | 'temp' | 'data') => {
    setUnitCat(cat);
    if (cat === 'length') { setFromUnit('km'); setToUnit('mi'); }
    else if (cat === 'mass') { setFromUnit('kg'); setToUnit('lb'); }
    else if (cat === 'data') { setFromUnit('MB'); setToUnit('GB'); }
    else { setFromUnit('C'); setToUnit('F'); }
  };

  const copyText = (val: string, label = 'Copied') => {
    invoke('clipboard_write', { text: val }).then(() => onNotify(label, val.slice(0, 64))).catch(() => {});
  };

  const tabs: Array<{ id: ToolTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'calc', label: 'Calc', icon: Calculator },
    { id: 'qr', label: 'QR Code', icon: QrCode },
    { id: 'hash', label: 'File Hash', icon: Hash },
    { id: 'color', label: 'Color', icon: Palette },
    { id: 'units', label: 'Units', icon: ArrowLeftRight },
    { id: 'encode', label: 'Encode', icon: Code2 },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      <div className="flex shrink-0 items-center gap-1.5">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-medium transition ${
                active
                  ? 'border-transparent bg-[var(--accent)] text-slate-950'
                  : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'calc' && (
        <div className="flex min-h-0 flex-1 gap-2.5">
          <div className="flex flex-1 flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <input
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') runCalc(); }}
              placeholder="e.g. (12 + 8) * sin(pi / 2) ^ 2"
              className="capsule-input w-full text-sm"
            />
            <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[rgba(var(--bg-rgb),0.45)] px-3.5 py-2.5">
              <span className="truncate text-2xl font-bold tabular-nums">{calcResult}</span>
              <div className="flex gap-1.5">
                <button onClick={() => copyText(calcResult, 'Result Copied')} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1.5 hover:bg-[var(--surface-hover)]" title="Copy result">
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button onClick={runCalc} className="rounded-lg bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-slate-950">
                  = Eval
                </button>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-1.5 pt-1">
              {['7', '8', '9', '/', 'sqrt(', '4', '5', '6', '*', 'pi', '1', '2', '3', '-', '^', '0', '.', '(', ')', '+'].map((k) => (
                <button
                  key={k}
                  onClick={() => setExpr((prev) => prev + k)}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] py-1.5 text-xs font-medium hover:bg-[var(--surface-hover)]"
                >
                  {k}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              <button onClick={() => setExpr((prev) => prev.slice(0, -1))} className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] py-1 text-xs hover:bg-[var(--surface-hover)]">
                Backspace
              </button>
              <button onClick={() => { setExpr(''); setCalcResult('0'); }} className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] py-1 text-xs hover:bg-[var(--surface-hover)]">
                Clear
              </button>
            </div>
          </div>
          <div className="capsule-scroll flex w-[215px] shrink-0 flex-col gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5">
            <div className="text-[11px] font-semibold">History</div>
            {calcHistory.map((item, i) => (
              <button
                key={`${item.expr}-${i}`}
                onClick={() => { setExpr(item.expr); setCalcResult(item.res); }}
                className="flex flex-col rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-left hover:bg-[var(--surface-hover)]"
              >
                <span className="truncate text-[10px] text-[var(--fg-dim)]">{item.expr}</span>
                <span className="truncate text-xs font-semibold tabular-nums">= {item.res}</span>
              </button>
            ))}
            {calcHistory.length === 0 && <div className="text-[11px] text-[var(--fg-dim)]">No calculations yet.</div>}
          </div>
        </div>
      )}

      {tab === 'qr' && (
        <div className="flex min-h-0 flex-1 gap-3">
          <div className="flex flex-1 flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <div className="text-xs font-semibold">Offline QR Generator</div>
            <textarea
              value={qrText}
              onChange={(e) => setQrText(e.target.value)}
              placeholder="Enter URL or text (up to ~106 UTF-8 bytes)…"
              className="capsule-input flex-1 resize-none"
            />
            {qrError && <div className="text-[11px] text-amber-400">{qrError}</div>}
            <div className="flex gap-2">
              <button onClick={() => copyText(qrText, 'Text Copied')} className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs hover:bg-[var(--surface-hover)]">
                <Copy className="h-3.5 w-3.5" /> Copy Text
              </button>
              <button onClick={downloadQr} disabled={!!qrError} className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-slate-950 disabled:opacity-45">
                <Download className="h-3.5 w-3.5" /> Save PNG
              </button>
            </div>
          </div>
          <div className="flex w-[240px] shrink-0 flex-col items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <canvas ref={qrCanvasRef} className="rounded-lg bg-white shadow-md" />
          </div>
        </div>
      )}

      {tab === 'hash' && (
        <div className="flex flex-1 flex-col gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={pickHashFile} className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-slate-950">
              <FolderOpen className="h-3.5 w-3.5" /> Pick File
            </button>
            {(['sha256', 'sha1', 'md5'] as const).map((a) => (
              <button
                key={a}
                onClick={() => recomputeHash(a)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium uppercase ${
                  hashAlgo === a ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.18)] text-[var(--accent)]' : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
          <div className="truncate text-[11px] text-[var(--fg-muted)]">{hashPath || 'No file selected.'}</div>
          <textarea
            readOnly
            value={hashBusy ? 'Computing checksum…' : hashOut}
            placeholder="Digest will appear here…"
            className="capsule-input h-24 resize-none font-mono text-xs"
          />
          <div>
            <button
              disabled={!hashOut || hashBusy}
              onClick={() => copyText(hashOut, `${hashAlgo.toUpperCase()} Copied`)}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs hover:bg-[var(--surface-hover)] disabled:opacity-45"
            >
              <Copy className="h-3.5 w-3.5" /> Copy Checksum
            </button>
          </div>
        </div>
      )}

      {tab === 'color' && (
        <div className="flex flex-1 items-center gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex flex-col items-center gap-2">
            <div className="h-28 w-28 rounded-2xl border border-white/15 shadow-lg" style={{ background: colorHex }} />
            <input
              type="color"
              value={colorHex}
              onChange={(e) => setColorHex(e.target.value)}
              className="h-8 w-28 cursor-pointer rounded-lg border border-[var(--border)] bg-transparent"
            />
          </div>
          <div className="flex flex-1 flex-col gap-2">
            {([['HEX', colorHex], ['RGB', rgbStr], ['HSL', hslStr]] as const).map(([label, val]) => (
              <div key={label} className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[rgba(var(--bg-rgb),0.45)] px-3 py-2">
                <span className="w-10 text-[11px] font-semibold text-[var(--fg-muted)]">{label}</span>
                {label === 'HEX' ? (
                  <input value={colorHex} onChange={(e) => setColorHex(e.target.value)} className="capsule-input flex-1 font-mono" />
                ) : (
                  <span className="flex-1 font-mono text-xs">{val}</span>
                )}
                <button onClick={() => copyText(val, `${label} Copied`)} className="rounded-lg p-1.5 hover:bg-[var(--surface-hover)]">
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'units' && (
        <div className="flex flex-1 flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex gap-1.5">
            {(['length', 'mass', 'temp', 'data'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => switchUnitCat(cat)}
                className={`rounded-lg border px-3 py-1 text-xs capitalize ${
                  unitCat === cat ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.18)] text-[var(--accent)]' : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-5 items-center gap-2">
            <input
              type="number"
              value={unitVal}
              onChange={(e) => setUnitVal(e.target.value)}
              className="capsule-input col-span-2 text-sm tabular-nums"
            />
            <select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className="capsule-input">
              {unitOptions.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
            <button
              onClick={() => { const a = fromUnit; setFromUnit(toUnit); setToUnit(a); }}
              className="flex h-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]"
              title="Swap units"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </button>
            <select value={toUnit} onChange={(e) => setToUnit(e.target.value)} className="capsule-input">
              {unitOptions.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[rgba(var(--bg-rgb),0.45)] px-4 py-3">
            <div>
              <div className="text-[11px] text-[var(--fg-muted)]">Converted</div>
              <div className="text-2xl font-bold tabular-nums">{convertUnit()} <span className="text-sm font-medium text-[var(--fg-muted)]">{toUnit}</span></div>
            </div>
            <button onClick={() => copyText(`${convertUnit()} ${toUnit}`, 'Converted Value Copied')} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs hover:bg-[var(--surface-hover)]">
              <Copy className="mr-1 inline h-3.5 w-3.5" /> Copy
            </button>
          </div>
        </div>
      )}

      {tab === 'encode' && (
        <div className="flex min-h-0 flex-1 flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              ['Base64 +', () => { try { setEncOut(btoa(unescape(encodeURIComponent(encIn)))); } catch (e) { setEncOut(String(e)); } }],
              ['Base64 −', () => { try { setEncOut(decodeURIComponent(escape(atob(encIn.trim())))); } catch (e) { setEncOut(String(e)); } }],
              ['URL +', () => setEncOut(encodeURIComponent(encIn))],
              ['URL −', () => { try { setEncOut(decodeURIComponent(encIn)); } catch (e) { setEncOut(String(e)); } }],
              ['JSON Pretty', () => { try { setEncOut(JSON.stringify(JSON.parse(encIn), null, 2)); } catch (e) { setEncOut(String(e)); } }],
              ['JSON Min', () => { try { setEncOut(JSON.stringify(JSON.parse(encIn))); } catch (e) { setEncOut(String(e)); } }],
              ['UUID', () => setEncOut(crypto.randomUUID())],
              ['Timestamp', () => setEncOut(`${Math.floor(Date.now() / 1000)} (${new Date().toISOString()})`)],
            ].map(([label, fn]) => (
              <button
                key={label as string}
                onClick={fn as () => void}
                className="rounded-lg border border-[var(--border)] bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium hover:bg-white/[0.14]"
              >
                {label as string}
              </button>
            ))}
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-2 gap-2">
            <textarea
              value={encIn}
              onChange={(e) => setEncIn(e.target.value)}
              placeholder="Input text, Base64, URL, or JSON…"
              className="capsule-input resize-none font-mono text-[11px]"
            />
            <textarea
              readOnly
              value={encOut}
              placeholder="Output…"
              className="capsule-input resize-none font-mono text-[11px]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => { setEncIn(''); setEncOut(''); }} className="rounded-lg border border-[var(--border)] px-3 py-1 text-xs hover:bg-[var(--surface-hover)]">Clear</button>
            <button disabled={!encOut} onClick={() => copyText(encOut, 'Output Copied')} className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-slate-950 disabled:opacity-40">
              <Copy className="h-3.5 w-3.5" /> Copy Output
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
