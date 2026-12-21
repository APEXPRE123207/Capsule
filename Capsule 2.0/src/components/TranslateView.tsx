// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useState } from 'react';
import { ArrowLeftRight, Copy, X } from 'lucide-react';
import { invoke } from '../lib/ipc';

const LANGS = [
  ['auto', 'Auto Detect'], ['en', 'English'], ['es', 'Spanish'], ['fr', 'French'],
  ['de', 'German'], ['hi', 'Hindi'], ['ja', 'Japanese'], ['ko', 'Korean'],
  ['zh', 'Chinese'], ['ru', 'Russian'], ['pt', 'Portuguese'], ['ar', 'Arabic'],
];

interface TranslateViewProps {
  sourceText: string;
  setSourceText: (s: string) => void;
  defaultSource?: string;
  defaultTarget?: string;
}

export function TranslateView({ sourceText, setSourceText, defaultSource = 'auto', defaultTarget = 'en' }: TranslateViewProps) {
  const [src, setSrc] = useState(defaultSource);
  const [tgt, setTgt] = useState(defaultTarget);
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);

  const translate = async () => {
    const q = sourceText.trim();
    if (!q || busy) return;
    setBusy(true);
    try {
      const res = await invoke<{ text: string }>('translate_text', { text: q, source: src, target: tgt });
      setOut(res?.text || '');
    } catch (e) {
      setOut(`Error: ${e}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 gap-2.5">
      <div className="flex flex-1 flex-col gap-1.5">
        <select value={src} onChange={(e) => setSrc(e.target.value)} className="capsule-input">
          {LANGS.map(([c, l]) => <option key={c} value={c}>{l}</option>)}
        </select>
        <textarea
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value)}
          placeholder="Type or paste text to translate (no login required)…"
          className="capsule-input flex-1 resize-none"
        />
      </div>
      <div className="flex shrink-0 flex-col items-center justify-center gap-2">
        <button
          disabled={src === 'auto'}
          onClick={() => {
            if (src === 'auto') return;
            const prevS = src, prevT = tgt;
            setSrc(prevT); setTgt(prevS);
            setSourceText(out); setOut(sourceText);
          }}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] disabled:opacity-40"
          title="Swap"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>
        <button
          onClick={translate}
          disabled={busy || !sourceText.trim()}
          className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-slate-950 disabled:opacity-45"
        >
          {busy ? '…' : 'Translate'}
        </button>
        <button onClick={() => out && invoke('clipboard_write', { text: out })} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[var(--surface-hover)]" title="Copy">
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button onClick={() => { setSourceText(''); setOut(''); }} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[var(--surface-hover)]" title="Clear">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        <select value={tgt} onChange={(e) => setTgt(e.target.value)} className="capsule-input">
          {LANGS.filter(([c]) => c !== 'auto').map(([c, l]) => <option key={c} value={c}>{l}</option>)}
        </select>
        <textarea value={out} readOnly placeholder="Translation…" className="capsule-input flex-1 resize-none" />
      </div>
    </div>
  );
}
