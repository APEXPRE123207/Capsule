// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useState } from 'react';
import { Copy, ExternalLink, File, Folder, FolderOpen, Search } from 'lucide-react';
import { fmtBytes, invoke } from '../lib/ipc';
import type { FileEntry, Settings } from '../types';

interface FileSearchViewProps {
  settings: Settings;
  onUpdate: <K extends keyof Settings>(key: K, value: Settings[K]) => Promise<void>;
  onNotify: (title: string, body: string) => void;
}

export function FileSearchView({ settings, onUpdate, onNotify }: FileSearchViewProps) {
  const [root, setRoot] = useState(settings.searchRoots?.[0] || '');
  const [query, setQuery] = useState('');
  const [ext, setExt] = useState('');
  const [results, setResults] = useState<FileEntry[]>([]);
  const [busy, setBusy] = useState(false);

  const pickRoot = async () => {
    const picked = await invoke<string | null>('pick_folder').catch(() => null);
    if (!picked) return;
    setRoot(picked);
    const next = [picked, ...(settings.searchRoots || []).filter((r) => r !== picked)].slice(0, 6);
    onUpdate('searchRoots', next);
  };

  const runSearch = async () => {
    if (!root.trim()) {
      await pickRoot();
      return;
    }
    setBusy(true);
    try {
      const list = await invoke<FileEntry[]>('search_files', {
        root: root.trim(),
        query: query.trim(),
        ext: ext.trim().replace(/^\./, ''),
        limit: 120,
      });
      setResults(Array.isArray(list) ? list : []);
    } catch {
      setResults([]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          onClick={pickRoot}
          className="flex max-w-[200px] shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs hover:bg-[var(--surface-hover)]"
          title={root || 'Choose folder'}
        >
          <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
          <span className="truncate">{root ? root.split(/[/\\]/).pop() || root : 'Pick Folder'}</span>
        </button>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') runSearch(); }}
          placeholder="Filename contains…"
          className="capsule-input flex-1"
        />
        <input
          value={ext}
          onChange={(e) => setExt(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') runSearch(); }}
          placeholder="ext (pdf)"
          className="capsule-input w-24"
        />
        <button
          onClick={runSearch}
          disabled={busy}
          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-slate-950 disabled:opacity-50"
        >
          <Search className="h-3.5 w-3.5" /> {busy ? 'Scanning…' : 'Search'}
        </button>
      </div>

      <div className="capsule-scroll flex flex-1 flex-col gap-1 pr-1">
        {results.map((f) => (
          <div
            key={f.path}
            className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 hover:bg-[var(--surface-hover)]"
          >
            {f.isDir ? (
              <Folder className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            ) : (
              <File className="h-4 w-4 shrink-0 text-[var(--fg-muted)]" />
            )}
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium">{f.name}</div>
              <div className="truncate text-[10px] text-[var(--fg-dim)]">{f.path}</div>
            </div>
            {!f.isDir && <span className="shrink-0 text-[10px] text-[var(--fg-muted)] tabular-nums">{fmtBytes(f.size)}</span>}
            <button onClick={() => invoke('open_file', { path: f.path })} className="rounded-md p-1 hover:bg-[var(--surface-hover)]" title="Open">
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => invoke('reveal_file', { path: f.path })} className="rounded-md p-1 hover:bg-[var(--surface-hover)]" title="Reveal in Explorer">
              <FolderOpen className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => invoke('clipboard_write', { text: f.path }).then(() => onNotify('Path Copied', f.name))} className="rounded-md p-1 hover:bg-[var(--surface-hover)]" title="Copy Path">
              <Copy className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        {!busy && results.length === 0 && (
          <div className="flex flex-1 items-center justify-center text-xs text-[var(--fg-dim)]">
            {root ? 'Enter a filter and press Search.' : 'Pick a folder to search files locally.'}
          </div>
        )}
      </div>
    </div>
  );
}
