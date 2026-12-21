// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useEffect, useState } from 'react';
import { ArrowLeftRight, Copy, Download, FolderOpen, Trash2 } from 'lucide-react';
import { invoke } from '../lib/ipc';
import type { OcrHistoryItem } from '../types';

interface OcrViewProps {
  text: string;
  setText: (t: string) => void;
  defaultLang?: string;
  onTranslate: (t: string) => void;
}

export function OcrView({ text, setText, defaultLang = 'auto', onTranslate }: OcrViewProps) {
  const [lang, setLang] = useState(defaultLang);
  const [langs, setLangs] = useState<string[]>([]);
  const [history, setHistory] = useState<OcrHistoryItem[]>([]);
  const [busy, setBusy] = useState(false);

  const loadMeta = async () => {
    const [l, h] = await Promise.all([
      invoke<string[]>('ocr_languages').catch(() => []),
      invoke<OcrHistoryItem[]>('ocr_history').catch(() => []),
    ]);
    setLangs(Array.isArray(l) ? l : []);
    setHistory(Array.isArray(h) ? h : []);
  };

  useEffect(() => { loadMeta(); }, []);

  const pickImage = async () => {
    const paths = await invoke<string[]>('pick_files', {
      multi: false,
      filterName: 'Images',
      extensions: ['png', 'jpg', 'jpeg', 'bmp', 'webp', 'tif', 'tiff'],
    });
    if (!paths?.length) return;
    setBusy(true);
    try {
      const res = await invoke<{ text: string }>('ocr_file', { path: paths[0], lang: lang === 'auto' ? null : lang });
      setText(res?.text || '');
      loadMeta();
    } catch (e) {
      setText(`OCR error: ${e}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 gap-2.5">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <button onClick={pickImage} className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-slate-950">
            <FolderOpen className="h-3.5 w-3.5" /> {busy ? 'Reading…' : 'Pick Image'}
          </button>
          <select value={lang} onChange={(e) => setLang(e.target.value)} className="capsule-input py-1">
            <option value="auto">Auto (System)</option>
            {langs.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          <button onClick={() => invoke('clipboard_write', { text })} className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs hover:bg-[var(--surface-hover)]">
            <Copy className="h-3.5 w-3.5" /> Copy
          </button>
          <button onClick={() => text && onTranslate(text)} className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs hover:bg-[var(--surface-hover)]">
            <ArrowLeftRight className="h-3.5 w-3.5" /> Translate
          </button>
          <button onClick={() => text && invoke('save_text_file', { defaultName: 'Capsule-OCR.txt', content: text })} className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs hover:bg-[var(--surface-hover)]">
            <Download className="h-3.5 w-3.5" /> Export
          </button>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Extracted text appears here (100% offline Windows OCR)…"
          className="capsule-input flex-1 resize-none"
        />
      </div>
      <div className="capsule-scroll flex w-[205px] shrink-0 flex-col gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold">History</span>
          <button onClick={async () => { await invoke('ocr_clear_history'); loadMeta(); }} className="rounded p-1 hover:bg-red-500/20 hover:text-red-400">
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
        {history.map((h) => (
          <button key={h.id} onClick={() => setText(h.text)} className="truncate rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-left text-[11px] hover:bg-[var(--surface-hover)]">
            {h.text.slice(0, 60)}
          </button>
        ))}
        {history.length === 0 && <div className="text-[11px] text-[var(--fg-dim)]">No OCR history yet</div>}
      </div>
    </div>
  );
}
