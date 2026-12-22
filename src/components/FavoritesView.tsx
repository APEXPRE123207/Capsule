// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useState } from 'react';
import { Bookmark, Copy, ExternalLink, File, FolderOpen, Plus, Trash2, Upload } from 'lucide-react';
import { invoke } from '../lib/ipc';
import type { Settings, UrlFavorite } from '../types';

interface FavoritesViewProps {
  settings: Settings;
  onUpdate: <K extends keyof Settings>(key: K, value: Settings[K]) => Promise<void>;
  onNotify: (title: string, body: string) => void;
}

export function FavoritesView({ settings, onUpdate, onNotify }: FavoritesViewProps) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const items = settings.urlFavorites || [];

  const add = () => {
    let cleanUrl = url.trim();
    if (!cleanUrl) return;
    if (!/^https?:\/\//i.test(cleanUrl)) cleanUrl = `https://${cleanUrl}`;
    const label = title.trim() || (() => {
      try { return new URL(cleanUrl).hostname; } catch { return cleanUrl; }
    })();
    const next: UrlFavorite[] = [{ id: Date.now(), title: label, url: cleanUrl }, ...items];
    onUpdate('urlFavorites', next);
    setTitle('');
    setUrl('');
    onNotify('Favorite Added', label);
  };

  const remove = (id: number) => {
    onUpdate('urlFavorites', items.filter((i) => i.id !== id));
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      <div className="flex shrink-0 items-center gap-1.5">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (optional)"
          className="capsule-input w-44"
        />
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') add(); }}
          placeholder="https://example.com"
          className="capsule-input flex-1"
        />
        <button onClick={add} className="flex shrink-0 items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-slate-950">
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </div>

      <div className="capsule-scroll flex flex-1 flex-col gap-1.5 pr-1">
        {items.map((fav) => (
          <div key={fav.id} className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 hover:bg-[var(--surface-hover)]">
            <Bookmark className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold">{fav.title}</div>
              <div className="truncate text-[10px] text-[var(--fg-dim)]">{fav.url}</div>
            </div>
            <button onClick={() => invoke('open_url', { url: fav.url })} className="rounded-md p-1.5 hover:bg-[var(--surface-hover)]" title="Open">
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => invoke('clipboard_write', { text: fav.url }).then(() => onNotify('Copied', fav.url))} className="rounded-md p-1.5 hover:bg-[var(--surface-hover)]" title="Copy URL">
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => remove(fav.id)} className="rounded-md p-1.5 hover:bg-red-500/20 hover:text-red-400" title="Delete">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        {items.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 text-xs text-[var(--fg-dim)]">
            <Bookmark className="h-7 w-7 opacity-40" />
            <span>Save URLs here or from Clipboard history.</span>
          </div>
        )}
      </div>
    </div>
  );
}

interface DropZoneViewProps {
  paths: string[];
  onOcr: (path: string) => void;
  onAddAlbum: (paths: string[]) => void;
  onClose: () => void;
}

export function DropZoneView({ paths, onOcr, onAddAlbum, onClose }: DropZoneViewProps) {
  const first = paths[0] || '';
  const isImage = /\.(png|jpe?g|webp|bmp|gif|tiff?|jfif|svg|ico)$/i.test(first);

  return (
    <div className="flex h-full w-full flex-col justify-between gap-2 px-4 py-3">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[rgba(var(--accent-rgb),0.18)] text-[var(--accent)]">
          {paths.length > 0 ? <File className="h-4 w-4" /> : <Upload className="h-4 w-4" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">
            {paths.length === 0 ? 'Drop files into Capsule' : `${paths.length} file${paths.length > 1 ? 's' : ''} received`}
          </div>
          <div className="truncate text-[11px] text-[var(--fg-muted)]">{first || 'Release to run quick actions.'}</div>
        </div>
        <button onClick={onClose} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs hover:bg-[var(--surface-hover)]">
          Done
        </button>
      </div>
      {paths.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => invoke('open_file', { path: first })} className="rounded-lg bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-slate-950">Open</button>
          <button onClick={() => invoke('reveal_file', { path: first })} className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs hover:bg-[var(--surface-hover)]">
            <FolderOpen className="h-3 w-3" /> Reveal
          </button>
          <button onClick={() => invoke('clipboard_write', { text: paths.join('\n') })} className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs hover:bg-[var(--surface-hover)]">
            <Copy className="h-3 w-3" /> Copy Path
          </button>
          {isImage && (
            <button onClick={() => onOcr(first)} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs hover:bg-[var(--surface-hover)]">
              OCR Text
            </button>
          )}
          <button onClick={() => onAddAlbum(paths)} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs hover:bg-[var(--surface-hover)]">
            Add to Album
          </button>
        </div>
      )}
    </div>
  );
}
